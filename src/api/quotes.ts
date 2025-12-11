import { apiClient } from './client';
import {
  Quote,
  CreateQuoteRequest,
  UpdateQuoteRequest,
  PaginatedResponse,
  QuoteListParams,
  QuoteConversionResult,
} from '../types/api.types';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { downloadAsync, documentDirectory } from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';

// Helper to convert cents to euros
const centsToEuros = (cents: number | undefined) => (cents ?? 0) / 100;

// Helper to convert euros to cents
const eurosToCents = (euros: number | undefined) => Math.round((euros ?? 0) * 100);

// Convert quote amounts from cents to euros
const convertQuoteFromApi = (quote: any): Quote => ({
  ...quote,
  subtotal: centsToEuros(quote.subtotal),
  taxAmount: centsToEuros(quote.taxAmount),
  totalAmount: centsToEuros(quote.totalAmount),
  lineItems: (quote.lineItems || []).map((item: any) => ({
    ...item,
    unitPrice: centsToEuros(item.unitPrice),
    amount: centsToEuros(item.amount),
  })),
});

export const quotesApi = {
  // Get all quotes with optional filters
  async getQuotes(params?: QuoteListParams): Promise<PaginatedResponse<Quote>> {
    const response = await apiClient.get<any>('/quotes', { params });
    const rawData = response.data?.data ?? response.data;
    const pagination = response.data?.pagination ?? response.data?.meta;
    
    const quotes = (Array.isArray(rawData) ? rawData : []).map(convertQuoteFromApi);
    
    return {
      data: quotes,
      pagination,
    };
  },

  // Get single quote by ID
  async getQuote(id: string): Promise<Quote> {
    const response = await apiClient.get<any>(`/quotes/${id}`);
    const rawData = response.data?.data ?? response.data;
    return convertQuoteFromApi(rawData);
  },

  // Create new quote
  async createQuote(data: CreateQuoteRequest): Promise<Quote> {
    // Convert lineItem prices from euros to cents for API
    const apiData = {
      clientId: data.clientId,
      issueDate: data.issueDate,
      validUntil: data.validUntil,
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
    
    const response = await apiClient.post<any>('/quotes', apiData);
    const rawData = response.data?.data ?? response.data;
    return convertQuoteFromApi(rawData);
  },

  // Update quote (DRAFT only)
  async updateQuote(id: string, data: UpdateQuoteRequest): Promise<Quote> {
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
    
    const response = await apiClient.put<any>(`/quotes/${id}`, apiData);
    const rawData = response.data?.data ?? response.data;
    return convertQuoteFromApi(rawData);
  },

  // Delete quote (DRAFT only)
  async deleteQuote(id: string): Promise<void> {
    await apiClient.delete(`/quotes/${id}`);
  },

  // Send quote via email
  async sendQuote(id: string): Promise<Quote> {
    const response = await apiClient.post<any>(`/quotes/${id}/send`);
    const rawData = response.data?.data ?? response.data;
    return convertQuoteFromApi(rawData);
  },

  // Accept quote (SENT → ACCEPTED)
  async acceptQuote(id: string): Promise<Quote> {
    const response = await apiClient.post<any>(`/quotes/${id}/accept`);
    const rawData = response.data?.data ?? response.data;
    return convertQuoteFromApi(rawData);
  },

  // Reject quote
  async rejectQuote(id: string): Promise<Quote> {
    const response = await apiClient.post<any>(`/quotes/${id}/reject`);
    const rawData = response.data?.data ?? response.data;
    return convertQuoteFromApi(rawData);
  },

  // Convert quote to order (ACCEPTED → CONVERTED)
  async convertToOrder(id: string): Promise<QuoteConversionResult> {
    const response = await apiClient.post<any>(`/quotes/${id}/convert`);
    console.log('Convert API response:', JSON.stringify(response.data, null, 2));
    
    const data = response.data?.data ?? response.data;
    
    // API returns the created order directly in data (not { quote, order })
    // Check if data is the order itself (has orderNumber property)
    if (data?.orderNumber) {
      // data IS the order
      return {
        quote: null as any, // Quote not returned, will be refetched
        order: data,
      };
    }
    
    // Fallback: Original format { quote: {...}, order: {...} }
    const quote = data?.quote;
    const order = data?.order ?? response.data?.order;
    
    if (!order) {
      console.error('Convert response missing order:', data);
      throw new Error('Ungültige Antwort vom Server - Auftrag fehlt');
    }
    
    return {
      quote: quote ? convertQuoteFromApi(quote) : null as any,
      order: order,
    };
  },

  // Download quote PDF
  async downloadPdf(id: string, quoteNumber: string): Promise<string> {
    const sessionCookie = await AsyncStorage.getItem('session-cookie');
    const pdfUrl = `https://www.simpleinvoice.at/api/v1/quotes/${id}/pdf`;
    const fileUri = `${documentDirectory}quote-${quoteNumber}.pdf`;
    
    const result = await downloadAsync(pdfUrl, fileUri, {
      headers: sessionCookie ? { Cookie: sessionCookie } : {},
    });
    
    if (result.status !== 200) {
      throw new Error('Failed to download PDF');
    }
    
    return result.uri;
  },

  // Get quote PDF URL
  getQuotePdfUrl(id: string): string {
    return `https://www.simpleinvoice.at/api/v1/quotes/${id}/pdf`;
  },

  // Share quote PDF
  async sharePdf(id: string, quoteNumber: string): Promise<void> {
    const fileUri = await this.downloadPdf(id, quoteNumber);
    
    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(fileUri, {
        mimeType: 'application/pdf',
        dialogTitle: `Angebot ${quoteNumber}`,
      });
    } else {
      throw new Error('Sharing is not available on this device');
    }
  },
};
