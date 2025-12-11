import { apiClient } from './client';
import {
  Order,
  CreateOrderRequest,
  UpdateOrderRequest,
  PaginatedResponse,
  OrderListParams,
  Delivery,
  CreateDeliveryRequest,
  DeliveryResult,
  CreateOrderInvoiceRequest,
  OrderInvoiceResult,
} from '../types/api.types';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { downloadAsync, documentDirectory } from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';

// Helper to convert cents to euros
const centsToEuros = (cents: number | undefined) => (cents ?? 0) / 100;

// Helper to convert euros to cents
const eurosToCents = (euros: number | undefined) => Math.round((euros ?? 0) * 100);

// Convert order amounts from cents to euros
const convertOrderFromApi = (order: any): Order => ({
  ...order,
  subtotal: centsToEuros(order.subtotal),
  taxAmount: centsToEuros(order.taxAmount),
  totalAmount: centsToEuros(order.totalAmount),
  totalInvoicedAmount: centsToEuros(order.totalInvoicedAmount),
  lineItems: (order.lineItems || []).map((item: any) => ({
    ...item,
    unitPrice: centsToEuros(item.unitPrice),
    amount: centsToEuros(item.amount),
    deliveredQuantity: item.deliveredQuantity ?? 0,
    invoicedQuantity: item.invoicedQuantity ?? 0,
  })),
});

export const ordersApi = {
  // Get all orders with optional filters
  async getOrders(params?: OrderListParams): Promise<PaginatedResponse<Order>> {
    const response = await apiClient.get<any>('/orders', { params });
    const rawData = response.data?.data ?? response.data;
    const pagination = response.data?.pagination ?? response.data?.meta;
    
    const orders = (Array.isArray(rawData) ? rawData : []).map(convertOrderFromApi);
    
    return {
      data: orders,
      pagination,
    };
  },

  // Get single order by ID
  async getOrder(id: string): Promise<Order> {
    const response = await apiClient.get<any>(`/orders/${id}`);
    const rawData = response.data?.data ?? response.data;
    return convertOrderFromApi(rawData);
  },

  // Create new order
  async createOrder(data: CreateOrderRequest): Promise<Order> {
    // Convert lineItem prices from euros to cents for API
    const apiData = {
      clientId: data.clientId,
      issueDate: data.issueDate,
      expectedDueDate: data.expectedDueDate,
      taxRate: Number(data.taxRate) || 20,
      notes: data.notes || '',
      terms: data.terms || '',
      lineItems: (data.lineItems || []).map((item: any) => ({
        description: item.description || 'Position',
        quantity: Number(item.quantity) || 1,
        unitPrice: eurosToCents(item.unitPrice),
        unit: item.unit || 'PIECE',
      })),
    };
    
    const response = await apiClient.post<any>('/orders', apiData);
    const rawData = response.data?.data ?? response.data;
    return convertOrderFromApi(rawData);
  },

  // Update order (DRAFT or IN_PROGRESS only)
  async updateOrder(id: string, data: UpdateOrderRequest): Promise<Order> {
    const apiData = {
      ...data,
      notes: data.notes || '',
      terms: data.terms || '',
      ...(data.lineItems && {
        lineItems: data.lineItems.map((item: any) => ({
          ...item,
          unitPrice: eurosToCents(item.unitPrice),
        })),
      }),
    };
    
    const response = await apiClient.put<any>(`/orders/${id}`, apiData);
    const rawData = response.data?.data ?? response.data;
    return convertOrderFromApi(rawData);
  },

  // Delete order (DRAFT only)
  async deleteOrder(id: string): Promise<void> {
    await apiClient.delete(`/orders/${id}`);
  },

  // Start order (DRAFT → IN_PROGRESS)
  async startOrder(id: string): Promise<Order> {
    const response = await apiClient.post<any>(`/orders/${id}/start`);
    const rawData = response.data?.data ?? response.data;
    return convertOrderFromApi(rawData);
  },

  // Cancel order
  async cancelOrder(id: string): Promise<Order> {
    const response = await apiClient.post<any>(`/orders/${id}/cancel`);
    const rawData = response.data?.data ?? response.data;
    return convertOrderFromApi(rawData);
  },

  // Record delivery
  async recordDelivery(id: string, data: CreateDeliveryRequest): Promise<DeliveryResult> {
    const response = await apiClient.post<any>(`/orders/${id}/delivery`, data);
    console.log('Delivery API response:', JSON.stringify(response.data, null, 2));
    
    const result = response.data?.data ?? response.data;
    
    // API might return just the delivery or { order, delivery }
    // Check if result has 'order' and 'delivery' properties
    if (result?.order && result?.delivery) {
      return {
        order: convertOrderFromApi(result.order),
        delivery: result.delivery,
      };
    }
    
    // If result is the delivery directly (has deliveryNumber)
    if (result?.deliveryNumber || result?.id) {
      return {
        order: null as any, // Will be refetched
        delivery: result,
      };
    }
    
    // Fallback - return what we have
    console.log('Delivery response format unknown:', result);
    return {
      order: null as any,
      delivery: result,
    };
  },

  // List deliveries for order
  async getDeliveries(id: string): Promise<Delivery[]> {
    const response = await apiClient.get<any>(`/orders/${id}/delivery`);
    const rawData = response.data?.data ?? response.data;
    return Array.isArray(rawData) ? rawData : [];
  },

  // Create invoice from order
  async createInvoiceFromOrder(id: string, data: CreateOrderInvoiceRequest): Promise<OrderInvoiceResult> {
    const response = await apiClient.post<any>(`/orders/${id}/invoice`, data);
    console.log('Create invoice API response:', JSON.stringify(response.data, null, 2));
    
    const result = response.data?.data ?? response.data;
    
    // API might return { order, invoice } or just the invoice
    if (result?.order && result?.invoice) {
      return {
        order: convertOrderFromApi(result.order),
        invoice: result.invoice,
      };
    }
    
    // If result is the invoice directly (has invoiceNumber)
    if (result?.invoiceNumber || result?.id) {
      return {
        order: null as any, // Will be refetched
        invoice: result,
      };
    }
    
    console.log('Invoice response format unknown:', result);
    return {
      order: null as any,
      invoice: result,
    };
  },

  // Download order PDF
  async downloadPdf(id: string, orderNumber: string): Promise<string> {
    const sessionCookie = await AsyncStorage.getItem('session-cookie');
    const pdfUrl = `https://www.simpleinvoice.at/api/v1/orders/${id}/pdf`;
    const fileUri = `${documentDirectory}order-${orderNumber}.pdf`;
    
    const result = await downloadAsync(pdfUrl, fileUri, {
      headers: sessionCookie ? { Cookie: sessionCookie } : {},
    });
    
    if (result.status !== 200) {
      throw new Error('Failed to download PDF');
    }
    
    return result.uri;
  },

  // Get order PDF URL
  getOrderPdfUrl(id: string): string {
    return `https://www.simpleinvoice.at/api/v1/orders/${id}/pdf`;
  },

  // Share order PDF
  async sharePdf(id: string, orderNumber: string): Promise<void> {
    const fileUri = await this.downloadPdf(id, orderNumber);
    
    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(fileUri, {
        mimeType: 'application/pdf',
        dialogTitle: `Auftrag ${orderNumber}`,
      });
    } else {
      throw new Error('Sharing is not available on this device');
    }
  },
};
