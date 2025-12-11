import { apiClient } from './client';
import { FinancialOverview, FinancialOverviewParams } from '../types/api.types';
import { DEMO_MODE, demoFinancialOverview, demoDelay } from './demoData';

// Default empty finances response
const getDefaultFinances = (): FinancialOverview => ({
  totalRevenue: 0,
  paidAmount: 0,
  unpaidAmount: 0,
  overdueAmount: 0,
  invoiceCount: 0,
  paidInvoiceCount: 0,
  unpaidInvoiceCount: 0,
  overdueInvoiceCount: 0,
  invoiceCounts: {
    total: 0,
    paid: 0,
    unpaid: 0,
    overdue: 0,
  },
});

export const financesApi = {
  // Get financial overview
  async getOverview(params?: FinancialOverviewParams): Promise<FinancialOverview> {
    if (DEMO_MODE) {
      await demoDelay();
      return demoFinancialOverview;
    }
    
    try {
      const response = await apiClient.get<any>('/finances/overview', { params });
      
      console.log('Finances API raw response:', JSON.stringify(response.data, null, 2));
      
      // API returns { stats: {...}, invoices: [...] }
      const stats = response.data?.stats ?? response.data?.data?.stats ?? {};
      
      // Check if we got valid data
      if (!stats || typeof stats !== 'object') {
        console.warn('Finances API returned invalid data, using defaults');
        return getDefaultFinances();
      }
      
      // Map API fields to our structure
      // API fields: totalRevenue, openInvoices, paidInvoices, cancelledInvoices, paidCount, openCount, cancelledCount
      // Prices are stored in cents, convert to euros
      return {
        totalRevenue: (stats.totalRevenue ?? 0) / 100,
        paidAmount: (stats.paidInvoices ?? 0) / 100,
        unpaidAmount: (stats.openInvoices ?? 0) / 100,
        overdueAmount: 0, // API doesn't provide this separately
        invoiceCount: (stats.paidCount ?? 0) + (stats.openCount ?? 0) + (stats.cancelledCount ?? 0),
        paidInvoiceCount: stats.paidCount ?? 0,
        unpaidInvoiceCount: stats.openCount ?? 0,
        overdueInvoiceCount: 0, // API doesn't provide this
        invoiceCounts: {
          total: (stats.paidCount ?? 0) + (stats.openCount ?? 0) + (stats.cancelledCount ?? 0),
          paid: stats.paidCount ?? 0,
          unpaid: stats.openCount ?? 0,
          overdue: 0,
        },
      };
    } catch (error: any) {
      console.error('Finances API error:', error);
      // Return empty data on error instead of throwing
      return getDefaultFinances();
    }
  },

  // Export financial data as CSV
  async exportCsv(params?: FinancialOverviewParams): Promise<Blob> {
    const response = await apiClient.get('/finances/export/csv', {
      params,
      responseType: 'blob',
    });
    return response.data;
  },

  // Export financial report as PDF
  async exportPdf(params?: FinancialOverviewParams): Promise<Blob> {
    const response = await apiClient.get('/finances/export/pdf', {
      params,
      responseType: 'blob',
    });
    return response.data;
  },
};
