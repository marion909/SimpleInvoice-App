import { useQuery, useMutation } from '@tanstack/react-query';
import { subscriptionApi } from '../api/subscription';

export const useSubscriptionUsage = () => {
  return useQuery({
    queryKey: ['subscription', 'usage'],
    queryFn: () => subscriptionApi.getUsage(),
    staleTime: 1000 * 60 * 2, // 2 minutes
  });
};

export const useCreateCheckoutSession = () => {
  return useMutation({
    mutationFn: (priceId: string) => subscriptionApi.createCheckoutSession(priceId),
  });
};

export const useCustomerPortal = () => {
  return useMutation({
    mutationFn: () => subscriptionApi.getCustomerPortal(),
  });
};
