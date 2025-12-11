import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { quotesApi } from '../api/quotes';
import {
  Quote,
  CreateQuoteRequest,
  UpdateQuoteRequest,
  QuoteListParams,
} from '../types/api.types';

// Query keys
export const quoteKeys = {
  all: ['quotes'] as const,
  lists: () => [...quoteKeys.all, 'list'] as const,
  list: (params?: QuoteListParams) => [...quoteKeys.lists(), params] as const,
  details: () => [...quoteKeys.all, 'detail'] as const,
  detail: (id: string) => [...quoteKeys.details(), id] as const,
};

// Get all quotes
export function useQuotes(params?: QuoteListParams) {
  return useQuery({
    queryKey: quoteKeys.list(params),
    queryFn: () => quotesApi.getQuotes(params),
  });
}

// Get single quote
export function useQuote(id: string) {
  return useQuery({
    queryKey: quoteKeys.detail(id),
    queryFn: () => quotesApi.getQuote(id),
    enabled: !!id,
  });
}

// Create quote
export function useCreateQuote() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (data: CreateQuoteRequest) => quotesApi.createQuote(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: quoteKeys.lists() });
    },
  });
}

// Update quote
export function useUpdateQuote() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateQuoteRequest }) =>
      quotesApi.updateQuote(id, data),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: quoteKeys.lists() });
      queryClient.invalidateQueries({ queryKey: quoteKeys.detail(id) });
    },
  });
}

// Delete quote
export function useDeleteQuote() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (id: string) => quotesApi.deleteQuote(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: quoteKeys.lists() });
    },
  });
}

// Send quote via email
export function useSendQuote() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (id: string) => quotesApi.sendQuote(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: quoteKeys.lists() });
      queryClient.invalidateQueries({ queryKey: quoteKeys.detail(id) });
    },
  });
}

// Accept quote
export function useAcceptQuote() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (id: string) => quotesApi.acceptQuote(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: quoteKeys.lists() });
      queryClient.invalidateQueries({ queryKey: quoteKeys.detail(id) });
    },
  });
}

// Reject quote
export function useRejectQuote() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (id: string) => quotesApi.rejectQuote(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: quoteKeys.lists() });
      queryClient.invalidateQueries({ queryKey: quoteKeys.detail(id) });
    },
  });
}

// Convert quote to order
export function useConvertQuoteToOrder() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (id: string) => quotesApi.convertToOrder(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: quoteKeys.lists() });
      queryClient.invalidateQueries({ queryKey: quoteKeys.detail(id) });
      // Also invalidate orders list since a new order was created
      queryClient.invalidateQueries({ queryKey: ['orders'] });
    },
  });
}

// Download quote PDF
export function useDownloadQuotePdf() {
  return useMutation({
    mutationFn: ({ id, quoteNumber }: { id: string; quoteNumber: string }) =>
      quotesApi.downloadPdf(id, quoteNumber),
  });
}

// Share quote PDF
export function useShareQuotePdf() {
  return useMutation({
    mutationFn: ({ id, quoteNumber }: { id: string; quoteNumber: string }) =>
      quotesApi.sharePdf(id, quoteNumber),
  });
}
