import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ordersApi } from '../api/orders';
import {
  Order,
  CreateOrderRequest,
  UpdateOrderRequest,
  OrderListParams,
  CreateDeliveryRequest,
  CreateOrderInvoiceRequest,
} from '../types/api.types';

// Query keys
export const orderKeys = {
  all: ['orders'] as const,
  lists: () => [...orderKeys.all, 'list'] as const,
  list: (params?: OrderListParams) => [...orderKeys.lists(), params] as const,
  details: () => [...orderKeys.all, 'detail'] as const,
  detail: (id: string) => [...orderKeys.details(), id] as const,
  deliveries: (id: string) => [...orderKeys.detail(id), 'deliveries'] as const,
};

// Get all orders
export function useOrders(params?: OrderListParams) {
  return useQuery({
    queryKey: orderKeys.list(params),
    queryFn: () => ordersApi.getOrders(params),
  });
}

// Get single order
export function useOrder(id: string) {
  return useQuery({
    queryKey: orderKeys.detail(id),
    queryFn: () => ordersApi.getOrder(id),
    enabled: !!id,
  });
}

// Get deliveries for order
export function useOrderDeliveries(id: string) {
  return useQuery({
    queryKey: orderKeys.deliveries(id),
    queryFn: () => ordersApi.getDeliveries(id),
    enabled: !!id,
  });
}

// Create order
export function useCreateOrder() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (data: CreateOrderRequest) => ordersApi.createOrder(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: orderKeys.lists() });
    },
  });
}

// Update order
export function useUpdateOrder() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateOrderRequest }) =>
      ordersApi.updateOrder(id, data),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: orderKeys.lists() });
      queryClient.invalidateQueries({ queryKey: orderKeys.detail(id) });
    },
  });
}

// Delete order
export function useDeleteOrder() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (id: string) => ordersApi.deleteOrder(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: orderKeys.lists() });
    },
  });
}

// Start order (DRAFT → IN_PROGRESS)
export function useStartOrder() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (id: string) => ordersApi.startOrder(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: orderKeys.lists() });
      queryClient.invalidateQueries({ queryKey: orderKeys.detail(id) });
    },
  });
}

// Cancel order
export function useCancelOrder() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (id: string) => ordersApi.cancelOrder(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: orderKeys.lists() });
      queryClient.invalidateQueries({ queryKey: orderKeys.detail(id) });
    },
  });
}

// Record delivery
export function useRecordDelivery() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: CreateDeliveryRequest }) =>
      ordersApi.recordDelivery(id, data),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: orderKeys.lists() });
      queryClient.invalidateQueries({ queryKey: orderKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: orderKeys.deliveries(id) });
    },
  });
}

// Create invoice from order
export function useCreateInvoiceFromOrder() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: CreateOrderInvoiceRequest }) =>
      ordersApi.createInvoiceFromOrder(id, data),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: orderKeys.lists() });
      queryClient.invalidateQueries({ queryKey: orderKeys.detail(id) });
      // Also invalidate invoices list since a new invoice was created
      queryClient.invalidateQueries({ queryKey: ['invoices'] });
    },
  });
}

// Download order PDF
export function useDownloadOrderPdf() {
  return useMutation({
    mutationFn: ({ id, orderNumber }: { id: string; orderNumber: string }) =>
      ordersApi.downloadPdf(id, orderNumber),
  });
}

// Share order PDF
export function useShareOrderPdf() {
  return useMutation({
    mutationFn: ({ id, orderNumber }: { id: string; orderNumber: string }) =>
      ordersApi.sharePdf(id, orderNumber),
  });
}
