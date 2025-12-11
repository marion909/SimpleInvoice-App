import { apiClient } from './client';
import {
  Invoice,
  CreateInvoiceRequest,
  UpdateInvoiceRequest,
  PaginatedResponse,
  InvoiceListParams,
} from '../types/api.types';
import { DEMO_MODE, demoInvoices, demoDelay } from './demoData';

// Local storage for demo mode mutations
let localDemoInvoices = [...demoInvoices];

export const invoicesApi = {
  // Get all invoices with optional filters
  async getInvoices(params?: InvoiceListParams): Promise<PaginatedResponse<Invoice>> {
    if (DEMO_MODE) {
      await demoDelay();
      let filtered = [...localDemoInvoices];
      
      if (params?.status) {
        filtered = filtered.filter(inv => inv.status === params.status);
      }
      if (params?.search) {
        const search = params.search.toLowerCase();
        filtered = filtered.filter(inv => 
          inv.invoiceNumber.toLowerCase().includes(search) ||
          inv.client?.name.toLowerCase().includes(search)
        );
      }
      
      return {
        data: filtered,
        meta: {
          total: filtered.length,
          page: params?.page || 1,
          limit: params?.limit || 10,
          totalPages: Math.ceil(filtered.length / (params?.limit || 10)),
        },
      };
    }
    const response = await apiClient.get<any>('/invoices', { params });
    const rawData = response.data?.data ?? response.data;
    const pagination = response.data?.pagination ?? response.data?.meta;
    
    // Helper to convert cents to euros
    const centsToEuros = (cents: number | undefined) => (cents ?? 0) / 100;
    
    // Convert amounts from cents to euros
    const invoices = (Array.isArray(rawData) ? rawData : []).map((invoice: any) => ({
      ...invoice,
      subtotal: centsToEuros(invoice.subtotal),
      taxAmount: centsToEuros(invoice.taxAmount),
      totalAmount: centsToEuros(invoice.totalAmount),
      lineItems: (invoice.lineItems || []).map((item: any) => ({
        ...item,
        unitPrice: centsToEuros(item.unitPrice),
        amount: centsToEuros(item.amount),
      })),
    }));
    
    return {
      data: invoices,
      meta: pagination,
    };
  },

  // Get single invoice by ID
  async getInvoice(id: string): Promise<Invoice> {
    if (DEMO_MODE) {
      await demoDelay();
      const invoice = localDemoInvoices.find(inv => inv.id === id);
      if (!invoice) throw new Error('Invoice not found');
      return invoice;
    }
    const response = await apiClient.get<any>(`/invoices/${id}`);
    const rawData = response.data?.data ?? response.data;
    
    // Helper to convert cents to euros
    const centsToEuros = (cents: number | undefined) => (cents ?? 0) / 100;
    
    // Convert amounts from cents to euros
    return {
      ...rawData,
      subtotal: centsToEuros(rawData.subtotal),
      taxAmount: centsToEuros(rawData.taxAmount),
      totalAmount: centsToEuros(rawData.totalAmount),
      lineItems: (rawData.lineItems || []).map((item: any) => ({
        ...item,
        unitPrice: centsToEuros(item.unitPrice),
        amount: centsToEuros(item.amount),
      })),
    };
  },

  // Create new invoice
  async createInvoice(data: CreateInvoiceRequest): Promise<Invoice> {
    if (DEMO_MODE) {
      await demoDelay();
      const lineItems = data.lineItems || [];
      const newInvoice: Invoice = {
        id: `invoice-${Date.now()}`,
        invoiceNumber: `RE-2024-${String(localDemoInvoices.length + 1).padStart(3, '0')}`,
        ...data,
        status: 'DRAFT',
        subtotal: lineItems.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0),
        taxAmount: lineItems.reduce((sum, item) => sum + item.quantity * item.unitPrice * ((item.taxRate || 0) / 100), 0),
        totalAmount: lineItems.reduce((sum, item) => sum + item.quantity * item.unitPrice * (1 + (item.taxRate || 0) / 100), 0),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      localDemoInvoices.unshift(newInvoice);
      return newInvoice;
    }
    
    try {
      // Convert lineItem prices from euros to cents for API
      // API requires strings (not null) for notes/terms, and at least one lineItem
      const apiData = {
        clientId: data.clientId,
        issueDate: data.issueDate,
        dueDate: data.dueDate,
        currency: data.currency || 'EUR',
        taxRate: Number(data.taxRate) || 20,
        notes: data.notes || '',
        terms: data.terms || '',
        lineItems: (data.lineItems || []).map((item: any) => ({
          description: item.description || 'Position',
          quantity: Number(item.quantity) || 1,
          unitPrice: Math.round((Number(item.unitPrice) || 0) * 100),
          unit: item.unit || 'PIECE',
        })),
      };
      
      console.log('Creating invoice with data:', JSON.stringify(apiData, null, 2));
      
      // Make the request and log the full response
      const response = await apiClient.post<any>('/invoices', apiData);
      
      console.log('Create invoice response:', JSON.stringify(response.data, null, 2));
      
      const rawData = response.data?.data ?? response.data;
      
      const centsToEuros = (cents: number | undefined) => (cents ?? 0) / 100;
      return {
        ...rawData,
        subtotal: centsToEuros(rawData.subtotal),
        taxAmount: centsToEuros(rawData.taxAmount),
        totalAmount: centsToEuros(rawData.totalAmount),
        lineItems: (rawData.lineItems || []).map((item: any) => ({
          ...item,
          unitPrice: centsToEuros(item.unitPrice),
          amount: centsToEuros(item.amount),
        })),
      };
    } catch (error: any) {
      console.error('Create invoice error:', error);
      console.error('Error response:', error.response?.data);
      
      // Check if it's just an email sending error - invoice may have been created
      const errorCode = error.response?.data?.error?.code;
      if (errorCode === 'EMAIL_FAILED') {
        // Email failed but invoice was likely created - treat as partial success
        console.warn('Invoice created but email notification failed');
        throw new Error('Rechnung wurde erstellt, aber E-Mail-Benachrichtigung fehlgeschlagen (Server-Konfigurationsproblem).');
      }
      
      throw new Error(error.response?.data?.message || error.message || 'Fehler beim Erstellen der Rechnung');
    }
  },

  // Update invoice
  async updateInvoice(id: string, data: UpdateInvoiceRequest): Promise<Invoice> {
    if (DEMO_MODE) {
      await demoDelay();
      const index = localDemoInvoices.findIndex(inv => inv.id === id);
      if (index === -1) throw new Error('Invoice not found');
      localDemoInvoices[index] = { ...localDemoInvoices[index], ...data, updatedAt: new Date().toISOString() };
      return localDemoInvoices[index];
    }
    // Convert lineItem prices from euros to cents for API if present
    const apiData = {
      ...data,
      ...(data.lineItems && {
        lineItems: data.lineItems.map((item: any) => ({
          ...item,
          unitPrice: Math.round((item.unitPrice ?? 0) * 100),
        })),
      }),
    };
    const response = await apiClient.put<any>(`/invoices/${id}`, apiData);
    const rawData = response.data?.data ?? response.data;
    
    const centsToEuros = (cents: number | undefined) => (cents ?? 0) / 100;
    return {
      ...rawData,
      subtotal: centsToEuros(rawData.subtotal),
      taxAmount: centsToEuros(rawData.taxAmount),
      totalAmount: centsToEuros(rawData.totalAmount),
      lineItems: (rawData.lineItems || []).map((item: any) => ({
        ...item,
        unitPrice: centsToEuros(item.unitPrice),
        amount: centsToEuros(item.amount),
      })),
    };
  },

  // Delete invoice
  async deleteInvoice(id: string): Promise<void> {
    if (DEMO_MODE) {
      await demoDelay();
      localDemoInvoices = localDemoInvoices.filter(inv => inv.id !== id);
      return;
    }
    await apiClient.delete(`/invoices/${id}`);
  },

  // Send invoice via email
  async sendInvoice(id: string): Promise<{ message: string }> {
    if (DEMO_MODE) {
      await demoDelay();
      const index = localDemoInvoices.findIndex(inv => inv.id === id);
      if (index !== -1) {
        localDemoInvoices[index] = { ...localDemoInvoices[index], status: 'SENT' };
      }
      return { message: 'Rechnung erfolgreich gesendet (Demo)' };
    }
    const response = await apiClient.post<any>(`/invoices/${id}/send`);
    return { message: response.data?.message ?? 'Rechnung gesendet' };
  },

  // Cancel invoice
  async cancelInvoice(id: string): Promise<Invoice> {
    if (DEMO_MODE) {
      await demoDelay();
      const index = localDemoInvoices.findIndex(inv => inv.id === id);
      if (index === -1) throw new Error('Invoice not found');
      localDemoInvoices[index] = { ...localDemoInvoices[index], status: 'CANCELLED' };
      return localDemoInvoices[index];
    }
    const response = await apiClient.post<any>(`/invoices/${id}/cancel`);
    const rawData = response.data?.data ?? response.data;
    
    const centsToEuros = (cents: number | undefined) => (cents ?? 0) / 100;
    return {
      ...rawData,
      subtotal: centsToEuros(rawData.subtotal),
      taxAmount: centsToEuros(rawData.taxAmount),
      totalAmount: centsToEuros(rawData.totalAmount),
      lineItems: (rawData.lineItems || []).map((item: any) => ({
        ...item,
        unitPrice: centsToEuros(item.unitPrice),
        amount: centsToEuros(item.amount),
      })),
    };
  },

  // Get invoice PDF URL
  getInvoicePdfUrl(id: string): string {
    return `https://www.simpleinvoice.at/api/v1/invoices/${id}/pdf`;
  },

  // Download invoice PDF (returns blob)
  async downloadInvoicePdf(id: string): Promise<Blob> {
    const response = await apiClient.get(`/invoices/${id}/pdf`, {
      responseType: 'blob',
    });
    return response.data;
  },

  // Record payment for invoice
  async recordPayment(id: string, data: {
    amount: number;
    paymentDate: string;
    method: 'BANK_TRANSFER' | 'CREDIT_CARD' | 'CASH' | 'PAYPAL' | 'STRIPE' | 'OTHER';
    reference?: string;
    notes?: string;
  }): Promise<{ payment: any; invoice: Invoice }> {
    const centsToEuros = (cents: number | undefined) => (cents ?? 0) / 100;
    const eurosToCents = (euros: number | undefined) => Math.round((euros ?? 0) * 100);
    
    const response = await apiClient.post<any>(`/invoices/${id}/payments`, {
      ...data,
      amount: eurosToCents(data.amount), // Convert to cents for API
    });
    
    console.log('Record payment API response:', JSON.stringify(response.data, null, 2));
    
    const result = response.data?.data ?? response.data;
    
    // Handle different response formats
    if (result?.invoice && result?.payment) {
      const rawInvoice = result.invoice;
      return {
        payment: result.payment,
        invoice: {
          ...rawInvoice,
          subtotal: centsToEuros(rawInvoice.subtotal),
          taxAmount: centsToEuros(rawInvoice.taxAmount),
          totalAmount: centsToEuros(rawInvoice.totalAmount),
          lineItems: (rawInvoice.lineItems || []).map((item: any) => ({
            ...item,
            unitPrice: centsToEuros(item.unitPrice),
            amount: centsToEuros(item.amount),
          })),
        },
      };
    }
    
    // If result is the payment directly
    return {
      payment: result,
      invoice: null as any,
    };
  },

  // Mark invoice as fully paid (convenience method)
  async markAsPaid(id: string, totalAmount: number): Promise<{ payment: any; invoice: Invoice }> {
    return this.recordPayment(id, {
      amount: totalAmount,
      paymentDate: new Date().toISOString(),
      method: 'BANK_TRANSFER',
    });
  },
};
