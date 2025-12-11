import { apiClient } from './client';
import { Payment, CreatePaymentRequest } from '../types/api.types';

export const paymentsApi = {
  // Get all payments for an invoice
  async getPayments(invoiceId: string): Promise<Payment[]> {
    const response = await apiClient.get<{ success: boolean; data: Payment[] }>(`/invoices/${invoiceId}/payments`);
    return response.data.data;
  },

  // Record new payment for an invoice
  async createPayment(invoiceId: string, data: CreatePaymentRequest): Promise<Payment> {
    const response = await apiClient.post<{ success: boolean; data: Payment }>(`/invoices/${invoiceId}/payments`, data);
    return response.data.data;
  },
};
