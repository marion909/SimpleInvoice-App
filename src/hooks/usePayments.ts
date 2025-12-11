import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { paymentsApi } from '../api/payments';
import { CreatePaymentRequest } from '../types/api.types';

export const usePayments = (invoiceId: string) => {
  return useQuery({
    queryKey: ['payments', invoiceId],
    queryFn: () => paymentsApi.getPayments(invoiceId),
    enabled: !!invoiceId,
  });
};

export const useCreatePayment = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ invoiceId, data }: { invoiceId: string; data: CreatePaymentRequest }) =>
      paymentsApi.createPayment(invoiceId, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['payments', variables.invoiceId] });
      queryClient.invalidateQueries({ queryKey: ['invoices', variables.invoiceId] });
      queryClient.invalidateQueries({ queryKey: ['invoices'] });
      queryClient.invalidateQueries({ queryKey: ['finances'] });
    },
  });
};
