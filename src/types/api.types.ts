// Common types
export type Currency = 'EUR' | 'USD' | 'GBP';
export type InvoiceStatus = 'DRAFT' | 'SENT' | 'PAID' | 'OVERDUE' | 'CANCELLED';
export type PaymentMethod = 'BANK_TRANSFER' | 'CREDIT_CARD' | 'CASH' | 'PAYPAL' | 'STRIPE' | 'OTHER';
export type Unit = 'PIECE' | 'HOUR' | 'DAY' | 'KM' | 'M2' | 'M3';
export type Language = 'de' | 'en';
export type SubscriptionPlan = 'FREE' | 'PRO_MONTHLY' | 'PRO_YEARLY';

// User and Auth types
export interface User {
  id: string;
  name: string;
  email: string;
  companyName: string;
  createdAt: string;
  updatedAt: string;
}

export interface Session {
  user: User;
  expires: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
  companyName: string;
}

// Article types
export interface Article {
  id: string;
  sku: string;
  name: string;
  description?: string;
  unitPrice: number;
  taxRate: number;
  unit: Unit;
  userId: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateArticleRequest {
  name: string;
  description?: string;
  unitPrice: number;
  taxRate: number;
  unit: Unit;
}

export interface UpdateArticleRequest extends Partial<CreateArticleRequest> {}

// Client types
export interface Client {
  id: string;
  name: string;
  email: string;
  phone?: string;
  address?: string;
  taxId?: string;
  userId: string;
  createdAt: string;
  updatedAt: string;
  _count?: {
    invoices: number;
  };
}

export interface CreateClientRequest {
  name: string;
  email: string;
  phone?: string;
  address?: string;
  taxId?: string;
}

export interface UpdateClientRequest extends Partial<CreateClientRequest> {}

// Invoice types
export interface LineItem {
  id?: string;
  description: string;
  quantity: number;
  unitPrice: number;
  unit: Unit;
  taxRate?: number;
  amount?: number;  // API uses 'amount' for line total
  total?: number;   // Alias for compatibility
  sortOrder?: number;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  status: InvoiceStatus;
  issueDate: string;
  dueDate: string;
  subtotal: number;
  taxRate: number;
  taxAmount: number;
  totalAmount: number;
  currency: Currency;
  notes?: string;
  terms?: string;
  shareToken?: string;
  clientId: string;
  client?: Client;
  userId: string;
  lineItems: LineItem[];
  payments?: Payment[];
  createdAt: string;
  updatedAt: string;
}

export interface CreateInvoiceRequest {
  clientId: string;
  issueDate: string;
  dueDate: string;
  currency: Currency;
  taxRate: number;
  notes?: string;
  terms?: string;
  lineItems: Omit<LineItem, 'id' | 'total'>[];
}

export interface UpdateInvoiceRequest extends Partial<CreateInvoiceRequest> {}

// Payment types
export interface Payment {
  id: string;
  amount: number;
  method: PaymentMethod;
  date: string;
  reference?: string;
  invoiceId: string;
  userId: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreatePaymentRequest {
  amount: number;
  method: PaymentMethod;
  date: string;
  reference?: string;
}

// Financial types
export interface FinancialOverview {
  totalRevenue: number;
  paidAmount: number;
  unpaidAmount: number;
  overdueAmount: number;
  invoiceCount: number;
  paidInvoiceCount: number;
  unpaidInvoiceCount: number;
  overdueInvoiceCount: number;
  // Mapped for convenience
  invoiceCounts?: {
    total: number;
    paid: number;
    unpaid: number;
    overdue: number;
  };
  revenueByMonth?: Array<{
    month: string;
    revenue: number;
  }>;
}

export interface FinanceExportParams {
  startDate?: string;
  endDate?: string;
  format: 'csv' | 'pdf';
}

// Settings types
export interface Settings {
  id: string;
  companyName: string;
  companyEmail: string;
  companyPhone?: string;
  companyAddress?: string;
  taxId?: string;
  logoUrl?: string;
  stampImageUrl?: string;
  defaultCurrency: Currency;
  defaultTaxRate: number;
  paymentTerms?: string;
  language: Language;
  invoicePrefix?: string;
  invoiceNumberStart?: number;
  smtpHost?: string;
  smtpPort?: number;
  smtpUser?: string;
  smtpPassword?: string;
  smtpSecure?: boolean;
  stripePublicKey?: string;
  stripeSecretKey?: string;
  userId: string;
  createdAt: string;
  updatedAt: string;
}

export interface UpdateSettingsRequest extends Partial<Omit<Settings, 'id' | 'userId' | 'createdAt' | 'updatedAt'>> {}

// Subscription types
export interface SubscriptionUsage {
  plan: SubscriptionPlan;
  invoices: {
    used: number;
    limit: number | null;
    percentage: number;
  };
  clients: {
    used: number;
    limit: number | null;
    percentage: number;
  };
  articles: {
    used: number;
    limit: number | null;
    percentage: number;
  };
}

export interface CheckoutSessionResponse {
  url: string;
}

export interface CustomerPortalResponse {
  url: string;
}

// API Response types
export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface ApiError {
  message: string;
  code?: string;
  statusCode?: number;
}

// API Request params
export interface PaginationParams {
  page?: number;
  limit?: number;
}

export interface InvoiceListParams extends PaginationParams {
  status?: InvoiceStatus;
  search?: string;
}

export interface ClientListParams extends PaginationParams {
  search?: string;
}

export interface ArticleListParams extends PaginationParams {
  search?: string;
}

export interface FinancialOverviewParams {
  startDate?: string;
  endDate?: string;
}

// ==========================================
// QUOTE TYPES
// ==========================================

export type QuoteStatus = 'DRAFT' | 'SENT' | 'ACCEPTED' | 'REJECTED' | 'EXPIRED' | 'CONVERTED';

export interface Quote {
  id: string;
  quoteNumber: string;
  status: QuoteStatus;
  issueDate: string;
  validUntil: string;
  subtotal: number;
  taxAmount: number;
  totalAmount: number;
  taxRate: number;
  currency: Currency;
  notes?: string;
  terms?: string;
  shareToken: string;
  clientId: string;
  client?: Client;
  lineItems: LineItem[];
  convertedOrder?: { id: string; orderNumber: string };
  createdAt: string;
  updatedAt: string;
}

export interface CreateQuoteRequest {
  clientId: string;
  issueDate: string;
  validUntil: string;
  currency?: Currency;
  taxRate?: number;
  notes?: string;
  terms?: string;
  lineItems: Omit<LineItem, 'id' | 'amount' | 'total'>[];
}

export interface UpdateQuoteRequest extends Partial<CreateQuoteRequest> {}

export interface QuoteListParams extends PaginationParams {
  status?: QuoteStatus;
  search?: string;
}

export interface QuoteConversionResult {
  quote: Quote;
  order: Order;
}

// ==========================================
// ORDER TYPES
// ==========================================

export type OrderStatus = 'DRAFT' | 'IN_PROGRESS' | 'PARTIALLY_COMPLETED' | 'COMPLETED' | 'INVOICED' | 'CANCELLED';

export interface OrderLineItem extends LineItem {
  deliveredQuantity: number;
  invoicedQuantity: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  status: OrderStatus;
  orderDate: string;
  deliveryDate?: string;
  currency: Currency;
  subtotal: number;
  taxAmount: number;
  totalAmount: number;
  totalInvoicedAmount: number;
  taxRate: number;
  notes?: string;
  terms?: string;
  shareToken: string;
  clientId: string;
  client?: Client;
  quoteId?: string;
  quoteNumber?: string;
  lineItems: OrderLineItem[];
  deliveries?: Delivery[];
  sourceQuote?: { id: string; quoteNumber: string };
  createdAt: string;
  updatedAt: string;
}

export interface CreateOrderRequest {
  clientId: string;
  orderDate: string;
  deliveryDate?: string;
  currency?: Currency;
  taxRate?: number;
  notes?: string;
  terms?: string;
  lineItems: Omit<LineItem, 'id' | 'amount' | 'total'>[];
}

export interface UpdateOrderRequest extends Partial<CreateOrderRequest> {}

export interface OrderListParams extends PaginationParams {
  status?: OrderStatus;
  search?: string;
}

// ==========================================
// DELIVERY TYPES
// ==========================================

export interface DeliveryItem {
  lineItemId: string;
  quantity: number;
}

export interface Delivery {
  id: string;
  deliveryNumber: string;
  deliveryDate: string;
  notes?: string;
  deliveredItems: DeliveryItem[];
}

export interface CreateDeliveryRequest {
  deliveredItems: DeliveryItem[];
  notes?: string;
  deliveryDate?: string;
}

export interface DeliveryResult {
  order: Order;
  delivery: Delivery;
}

// ==========================================
// ORDER INVOICE TYPES
// ==========================================

export interface CreateOrderInvoiceRequest {
  type: 'partial' | 'final';
  lineItems: Array<{
    lineItemId: string;
    quantity: number;
  }>;
}

export interface OrderInvoiceResult {
  order: Order;
  invoice: Invoice;
}

// ==========================================
// ONBOARDING TYPES
// ==========================================

export interface OnboardingRequest {
  companyName: string;
  companyAddress: string;
  companyEmail: string;
  companyPhone: string;
  taxId: string;
  defaultCurrency: Currency;
  defaultTaxRate: number;
}

export interface OnboardingStatus {
  isOnboarded: boolean;
}

// ==========================================
// PUBLIC PAYMENT TYPES
// ==========================================

export interface PublicInvoiceData {
  invoice: Invoice;
  tenant: {
    companyName: string;
    companyAddress: string;
    companyEmail: string;
    companyPhone: string;
  };
}

export interface PublicPaymentRequest {
  amount: number;
  method: PaymentMethod;
  reference?: string;
}
