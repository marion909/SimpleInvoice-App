import { apiClient } from './client';
import { SubscriptionUsage, CheckoutSessionResponse, CustomerPortalResponse } from '../types/api.types';

export const subscriptionApi = {
  // Get current usage stats and limits
  async getUsage(): Promise<SubscriptionUsage> {
    const response = await apiClient.get<{ success: boolean; data: SubscriptionUsage }>('/subscription/usage');
    return response.data.data;
  },

  // Create Stripe checkout session
  async createCheckoutSession(priceId: string): Promise<CheckoutSessionResponse> {
    const response = await apiClient.post<{ success: boolean; data: CheckoutSessionResponse }>('/subscription/checkout', { priceId });
    return response.data.data;
  },

  // Get Stripe customer portal URL
  async getCustomerPortal(): Promise<CustomerPortalResponse> {
    const response = await apiClient.get<{ success: boolean; data: CustomerPortalResponse }>('/subscription/portal');
    return response.data.data;
  },
};
