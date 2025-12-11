# SimpleInvoice API Documentation

**Version:** 1.0  
**Base URL:** `https://simpleinvoice.at/api/v1`  
**Authentication:** Session-based (NextAuth.js)

---

## Table of Contents

1. [Authentication](#authentication)
2. [Articles](#articles)
3. [Clients](#clients)
4. [Quotes](#quotes)
5. [Orders](#orders)
6. [Invoices](#invoices)
7. [Payments](#payments)
8. [Finances](#finances)
9. [Settings](#settings)
10. [Subscription](#subscription)
11. [Onboarding](#onboarding)
12. [Public Endpoints](#public-endpoints)

---

## Authentication

### Register
```http
POST /api/auth/register
Content-Type: application/json

{
  "name": "string",
  "email": "string",
  "password": "string",
  "companyName": "string"
}

Response 201:
{
  "success": true,
  "user": {
    "id": "string",
    "email": "string",
    "name": "string",
    "tenantId": "string"
  }
}
```

### Login
```http
POST /api/auth/signin
Content-Type: application/json

{
  "email": "string",
  "password": "string"
}
```

### Logout
```http
POST /api/auth/signout
```

### Get Session
```http
GET /api/auth/session

Response 200:
{
  "user": {
    "id": "string",
    "email": "string",
    "name": "string",
    "tenantId": "string"
  }
}
```

---

## Articles

### List Articles
```http
GET /api/v1/articles?search=string&page=1&limit=10

Response 200:
{
  "success": true,
  "data": [
    {
      "id": "string",
      "sku": "string",
      "name": "string",
      "description": "string|null",
      "unitPrice": "number",
      "unit": "PIECE|HOUR|DAY|KM|M2|M3",
      "taxRate": "number",
      "createdAt": "datetime",
      "updatedAt": "datetime"
    }
  ],
  "pagination": {
    "total": "number",
    "page": "number",
    "limit": "number",
    "totalPages": "number"
  }
}
```

### Get Article
```http
GET /api/v1/articles/[id]

Response 200:
{
  "success": true,
  "data": {
    "id": "string",
    "sku": "string",
    "name": "string",
    "description": "string|null",
    "unitPrice": "number",
    "unit": "PIECE|HOUR|DAY|KM|M2|M3",
    "taxRate": "number",
    "createdAt": "datetime",
    "updatedAt": "datetime"
  }
}
```

### Create Article
```http
POST /api/v1/articles
Content-Type: application/json

{
  "name": "string",
  "description": "string|null",
  "unitPrice": "number",
  "unit": "PIECE|HOUR|DAY|KM|M2|M3",
  "taxRate": "number"
}

Response 201:
{
  "success": true,
  "data": {
    "id": "string",
    "sku": "string", // Auto-generated
    "name": "string",
    "description": "string|null",
    "unitPrice": "number",
    "unit": "string",
    "taxRate": "number"
  }
}
```

### Update Article
```http
PUT /api/v1/articles/[id]
Content-Type: application/json

{
  "name": "string",
  "description": "string|null",
  "unitPrice": "number",
  "unit": "PIECE|HOUR|DAY|KM|M2|M3",
  "taxRate": "number"
}

Response 200:
{
  "success": true,
  "data": { /* Updated article */ }
}
```

### Delete Article
```http
DELETE /api/v1/articles/[id]

Response 200:
{
  "success": true,
  "message": "Article deleted successfully"
}
```

---

## Clients

### List Clients
```http
GET /api/v1/clients?search=string&page=1&limit=10

Response 200:
{
  "success": true,
  "data": [
    {
      "id": "string",
      "name": "string",
      "email": "string|null",
      "phone": "string|null",
      "address": "string|null",
      "taxId": "string|null",
      "_count": {
        "invoices": "number"
      }
    }
  ],
  "pagination": {
    "total": "number",
    "page": "number",
    "limit": "number",
    "totalPages": "number"
  }
}
```

### Get Client
```http
GET /api/v1/clients/[id]

Response 200:
{
  "success": true,
  "data": {
    "id": "string",
    "name": "string",
    "email": "string|null",
    "phone": "string|null",
    "address": "string|null",
    "taxId": "string|null",
    "invoices": [
      {
        "id": "string",
        "invoiceNumber": "string",
        "status": "string",
        "totalAmount": "number",
        "dueDate": "datetime"
      }
    ]
  }
}
```

### Create Client
```http
POST /api/v1/clients
Content-Type: application/json

{
  "name": "string",
  "email": "string|null",
  "phone": "string|null",
  "address": "string|null",
  "taxId": "string|null"
}

Response 201:
{
  "success": true,
  "data": { /* Created client */ }
}
```

### Update Client
```http
PUT /api/v1/clients/[id]
Content-Type: application/json

{
  "name": "string",
  "email": "string|null",
  "phone": "string|null",
  "address": "string|null",
  "taxId": "string|null"
}

Response 200:
{
  "success": true,
  "data": { /* Updated client */ }
}
```

### Delete Client
```http
DELETE /api/v1/clients/[id]

Response 200:
{
  "success": true,
  "message": "Client deleted successfully"
}

Error 400 (if client has invoices):
{
  "success": false,
  "error": "INVOICES_EXIST",
  "message": "Cannot delete client with existing invoices"
}
```

---

## Quotes

### List Quotes
```http
GET /api/v1/quotes?search=string&status=DRAFT|SENT|ACCEPTED|REJECTED|EXPIRED|CONVERTED

Response 200:
{
  "success": true,
  "data": [
    {
      "id": "string",
      "quoteNumber": "string (e.g., AG-2024-0001)",
      "status": "DRAFT|SENT|ACCEPTED|REJECTED|EXPIRED|CONVERTED",
      "issueDate": "datetime",
      "validUntil": "datetime",
      "totalAmount": "number (cents)",
      "client": {
        "id": "string",
        "name": "string"
      }
    }
  ]
}
```

### Get Quote
```http
GET /api/v1/quotes/[id]

Response 200:
{
  "success": true,
  "data": {
    "id": "string",
    "quoteNumber": "string",
    "status": "DRAFT|SENT|ACCEPTED|REJECTED|EXPIRED|CONVERTED",
    "issueDate": "datetime",
    "validUntil": "datetime",
    "subtotal": "number (cents)",
    "taxAmount": "number (cents)",
    "totalAmount": "number (cents)",
    "taxRate": "number",
    "notes": "string|null",
    "terms": "string|null",
    "shareToken": "string",
    "client": { ... },
    "lineItems": [
      {
        "id": "string",
        "description": "string",
        "quantity": "number",
        "unitPrice": "number (cents)",
        "unit": "string|null",
        "amount": "number (cents)"
      }
    ],
    "convertedOrder": { "id": "string", "orderNumber": "string" } | null
  }
}
```

### Create Quote
```http
POST /api/v1/quotes
Content-Type: application/json

{
  "clientId": "string",
  "issueDate": "date (YYYY-MM-DD)",
  "validUntil": "date (YYYY-MM-DD)",
  "taxRate": "number (default: 19)",
  "notes": "string|optional",
  "terms": "string|optional",
  "lineItems": [
    {
      "description": "string",
      "quantity": "number",
      "unitPrice": "number (cents)",
      "unit": "string|optional"
    }
  ]
}

Response 201:
{
  "success": true,
  "data": { ... quote object ... }
}
```

### Update Quote
```http
PUT /api/v1/quotes/[id]
Content-Type: application/json

Note: Only DRAFT quotes can be updated

Response 200:
{
  "success": true,
  "data": { ... updated quote ... }
}
```

### Delete Quote
```http
DELETE /api/v1/quotes/[id]

Note: Only DRAFT quotes can be deleted

Response 200:
{
  "success": true,
  "data": { "deleted": true }
}
```

### Send Quote
```http
POST /api/v1/quotes/[id]/send

Sends quote via email to client. Updates status to SENT.

Response 200:
{
  "success": true,
  "data": { ... updated quote with status SENT ... }
}
```

### Accept Quote
```http
POST /api/v1/quotes/[id]/accept

Updates status from SENT to ACCEPTED.

Response 200:
{
  "success": true,
  "data": { ... updated quote with status ACCEPTED ... }
}
```

### Reject Quote
```http
POST /api/v1/quotes/[id]/reject

Updates status to REJECTED.

Response 200:
{
  "success": true,
  "data": { ... updated quote with status REJECTED ... }
}
```

### Convert Quote to Order
```http
POST /api/v1/quotes/[id]/convert

Creates new order from ACCEPTED quote. Updates quote status to CONVERTED.

Response 200:
{
  "success": true,
  "data": {
    "quote": { ... updated quote with status CONVERTED ... },
    "order": { ... newly created order ... }
  }
}
```

### Generate Quote PDF
```http
GET /api/v1/quotes/[id]/pdf

Response 200:
Content-Type: application/pdf
Content-Disposition: attachment; filename="AG-2024-0001.pdf"
```

---

## Orders

### List Orders
```http
GET /api/v1/orders?search=string&status=DRAFT|IN_PROGRESS|PARTIALLY_COMPLETED|COMPLETED|INVOICED|CANCELLED

Response 200:
{
  "success": true,
  "data": [
    {
      "id": "string",
      "orderNumber": "string (e.g., AU-2024-0001)",
      "status": "DRAFT|IN_PROGRESS|PARTIALLY_COMPLETED|COMPLETED|INVOICED|CANCELLED",
      "issueDate": "datetime",
      "expectedDueDate": "datetime|null",
      "totalAmount": "number (cents)",
      "totalInvoicedAmount": "number (cents)",
      "client": {
        "id": "string",
        "name": "string"
      }
    }
  ]
}
```

### Get Order
```http
GET /api/v1/orders/[id]

Response 200:
{
  "success": true,
  "data": {
    "id": "string",
    "orderNumber": "string",
    "status": "DRAFT|IN_PROGRESS|PARTIALLY_COMPLETED|COMPLETED|INVOICED|CANCELLED",
    "issueDate": "datetime",
    "expectedDueDate": "datetime|null",
    "subtotal": "number (cents)",
    "taxAmount": "number (cents)",
    "totalAmount": "number (cents)",
    "totalInvoicedAmount": "number (cents)",
    "taxRate": "number",
    "notes": "string|null",
    "terms": "string|null",
    "shareToken": "string",
    "client": { ... },
    "lineItems": [
      {
        "id": "string",
        "description": "string",
        "quantity": "number",
        "unitPrice": "number (cents)",
        "unit": "string|null",
        "amount": "number (cents)",
        "deliveredQuantity": "number",
        "invoicedQuantity": "number"
      }
    ],
    "deliveries": [ ... ],
    "sourceQuote": { "id": "string", "quoteNumber": "string" } | null
  }
}
```

### Create Order
```http
POST /api/v1/orders
Content-Type: application/json

{
  "clientId": "string",
  "issueDate": "date (YYYY-MM-DD)",
  "expectedDueDate": "date (YYYY-MM-DD)|optional",
  "taxRate": "number (default: 19)",
  "notes": "string|optional",
  "terms": "string|optional",
  "lineItems": [
    {
      "description": "string",
      "quantity": "number",
      "unitPrice": "number (cents)",
      "unit": "string|optional"
    }
  ]
}

Response 201:
{
  "success": true,
  "data": { ... order object ... }
}
```

### Update Order
```http
PUT /api/v1/orders/[id]
Content-Type: application/json

Note: Only DRAFT or IN_PROGRESS orders can be updated

Response 200:
{
  "success": true,
  "data": { ... updated order ... }
}
```

### Delete Order
```http
DELETE /api/v1/orders/[id]

Note: Only DRAFT orders can be deleted

Response 200:
{
  "success": true,
  "data": { "deleted": true }
}
```

### Start Order
```http
POST /api/v1/orders/[id]/start

Updates status from DRAFT to IN_PROGRESS.

Response 200:
{
  "success": true,
  "data": { ... updated order with status IN_PROGRESS ... }
}
```

### Cancel Order
```http
POST /api/v1/orders/[id]/cancel

Updates status to CANCELLED.

Response 200:
{
  "success": true,
  "data": { ... updated order with status CANCELLED ... }
}
```

### Record Delivery
```http
POST /api/v1/orders/[id]/delivery
Content-Type: application/json

{
  "deliveredItems": [
    {
      "lineItemId": "string",
      "quantity": "number"
    }
  ],
  "notes": "string|optional",
  "deliveryDate": "date (YYYY-MM-DD)|optional"
}

Response 201:
{
  "success": true,
  "data": {
    "order": { ... updated order ... },
    "delivery": {
      "id": "string",
      "deliveryNumber": "string",
      "deliveryDate": "datetime",
      "notes": "string|null"
    }
  }
}

Note: Order status auto-updates:
- IN_PROGRESS: When at least one item has deliveries but not all complete
- PARTIALLY_COMPLETED: When some items are fully delivered
- COMPLETED: When all items are fully delivered
```

### List Deliveries
```http
GET /api/v1/orders/[id]/delivery

Response 200:
{
  "success": true,
  "data": [
    {
      "id": "string",
      "deliveryNumber": "string",
      "deliveryDate": "datetime",
      "notes": "string|null",
      "deliveredItems": [ ... ]
    }
  ]
}
```

### Create Invoice from Order
```http
POST /api/v1/orders/[id]/invoice
Content-Type: application/json

{
  "lineItems": [
    {
      "lineItemId": "string",
      "quantity": "number"
    }
  ]
}

Response 201:
{
  "success": true,
  "data": {
    "order": { ... updated order ... },
    "invoice": {
      "id": "string",
      "invoiceNumber": "string",
      ...
    }
  }
}

Note: Order status auto-updates to INVOICED when all items are 100% invoiced.
```

### Generate Order PDF
```http
GET /api/v1/orders/[id]/pdf

Response 200:
Content-Type: application/pdf
Content-Disposition: attachment; filename="AU-2024-0001.pdf"
```

---

## Invoices

### List Invoices
```http
GET /api/v1/invoices?search=string&status=DRAFT|SENT|PAID|OVERDUE|CANCELLED&page=1&limit=10

Response 200:
{
  "success": true,
  "data": [
    {
      "id": "string",
      "invoiceNumber": "string",
      "status": "DRAFT|SENT|PAID|OVERDUE|CANCELLED",
      "issueDate": "datetime",
      "dueDate": "datetime",
      "totalAmount": "number",
      "currency": "EUR|USD|GBP",
      "client": {
        "id": "string",
        "name": "string"
      }
    }
  ],
  "pagination": {
    "total": "number",
    "page": "number",
    "limit": "number",
    "totalPages": "number"
  }
}
```

### Get Invoice
```http
GET /api/v1/invoices/[id]

Response 200:
{
  "success": true,
  "data": {
    "id": "string",
    "invoiceNumber": "string",
    "status": "DRAFT|SENT|PAID|OVERDUE|CANCELLED",
    "issueDate": "datetime",
    "dueDate": "datetime",
    "subtotal": "number",
    "taxRate": "number",
    "taxAmount": "number",
    "totalAmount": "number",
    "currency": "EUR|USD|GBP",
    "notes": "string|null",
    "terms": "string|null",
    "shareToken": "string",
    "client": {
      "id": "string",
      "name": "string",
      "email": "string|null",
      "phone": "string|null",
      "address": "string|null",
      "taxId": "string|null"
    },
    "lineItems": [
      {
        "id": "string",
        "description": "string",
        "quantity": "number",
        "unitPrice": "number",
        "amount": "number",
        "unit": "PIECE|HOUR|DAY|KM|M2|M3",
        "sortOrder": "number"
      }
    ]
  }
}
```

### Create Invoice
```http
POST /api/v1/invoices
Content-Type: application/json

{
  "clientId": "string",
  "issueDate": "datetime",
  "dueDate": "datetime",
  "currency": "EUR|USD|GBP",
  "taxRate": "number",
  "notes": "string|null",
  "terms": "string|null",
  "lineItems": [
    {
      "description": "string",
      "quantity": "number",
      "unitPrice": "number",
      "unit": "PIECE|HOUR|DAY|KM|M2|M3"
    }
  ]
}

Response 201:
{
  "success": true,
  "data": { /* Created invoice */ },
  "message": "Invoice created successfully"
}

Error 402 (subscription limit):
{
  "success": false,
  "error": "LIMIT_REACHED",
  "message": "You have reached the limit of 20 invoices per month..."
}
```

### Update Invoice
```http
PUT /api/v1/invoices/[id]
Content-Type: application/json

{
  "clientId": "string",
  "issueDate": "datetime",
  "dueDate": "datetime",
  "currency": "EUR|USD|GBP",
  "taxRate": "number",
  "notes": "string|null",
  "terms": "string|null",
  "lineItems": [
    {
      "description": "string",
      "quantity": "number",
      "unitPrice": "number",
      "unit": "PIECE|HOUR|DAY|KM|M2|M3"
    }
  ]
}

Response 200:
{
  "success": true,
  "data": { /* Updated invoice */ }
}
```

### Delete Invoice
```http
DELETE /api/v1/invoices/[id]

Response 200:
{
  "success": true,
  "message": "Invoice deleted successfully"
}
```

### Send Invoice via Email
```http
POST /api/v1/invoices/[id]/send

Response 200:
{
  "success": true,
  "data": {
    "sent": true,
    "messageId": "string"
  }
}

Note: PDF is automatically attached to the email
```

### Cancel Invoice
```http
POST /api/v1/invoices/[id]/cancel

Response 200:
{
  "success": true,
  "data": { /* Updated invoice with CANCELLED status */ }
}
```

### Get Invoice PDF
```http
GET /api/v1/invoices/[id]/pdf

Response 200:
Content-Type: application/pdf
Returns: PDF file buffer
```

---

## Payments

### List Payments for Invoice
```http
GET /api/v1/invoices/[id]/payments

Response 200:
{
  "success": true,
  "data": [
    {
      "id": "string",
      "amount": "number",
      "paymentDate": "datetime",
      "method": "BANK_TRANSFER|CREDIT_CARD|CASH|PAYPAL|STRIPE|OTHER",
      "reference": "string|null",
      "notes": "string|null",
      "createdAt": "datetime"
    }
  ]
}
```

### Record Payment
```http
POST /api/v1/invoices/[id]/payments
Content-Type: application/json

{
  "amount": "number",
  "paymentDate": "datetime",
  "method": "BANK_TRANSFER|CREDIT_CARD|CASH|PAYPAL|STRIPE|OTHER",
  "reference": "string|null",
  "notes": "string|null"
}

Response 201:
{
  "success": true,
  "data": {
    "payment": { /* Created payment */ },
    "invoice": { /* Updated invoice (status may change to PAID) */ }
  }
}
```

---

## Finances

### Get Financial Overview
```http
GET /api/v1/finances/overview?startDate=YYYY-MM-DD&endDate=YYYY-MM-DD

Response 200:
{
  "success": true,
  "data": {
    "totalRevenue": "number",
    "paidAmount": "number",
    "unpaidAmount": "number",
    "overdueAmount": "number",
    "invoiceCount": "number",
    "paidInvoiceCount": "number",
    "unpaidInvoiceCount": "number",
    "overdueInvoiceCount": "number"
  }
}
```

### Export to CSV
```http
GET /api/v1/finances/export/csv?startDate=YYYY-MM-DD&endDate=YYYY-MM-DD

Response 200:
Content-Type: text/csv
Returns: CSV file with invoice data
```

### Export to PDF
```http
GET /api/v1/finances/export/pdf?startDate=YYYY-MM-DD&endDate=YYYY-MM-DD

Response 200:
Content-Type: application/pdf
Returns: PDF report with financial data
```

---

## Settings

### Get Settings
```http
GET /api/v1/settings

Response 200:
{
  "success": true,
  "data": {
    "companyName": "string",
    "companyAddress": "string|null",
    "companyEmail": "string|null",
    "companyPhone": "string|null",
    "taxId": "string|null",
    "logoUrl": "string|null",
    "stampImageUrl": "string|null",
    "defaultCurrency": "EUR|USD|GBP",
    "defaultTaxRate": "number",
    "defaultPaymentTerms": "number",
    "language": "de|en",
    "invoicePrefix": "string",
    "invoiceNumberStart": "number",
    "smtpHost": "string|null",
    "smtpPort": "number",
    "smtpSecure": "boolean",
    "smtpUser": "string|null",
    "stripeEnabled": "boolean"
  }
}
```

### Update Settings
```http
PUT /api/v1/settings
Content-Type: application/json

{
  "companyName": "string",
  "companyAddress": "string|null",
  "companyEmail": "string|null",
  "companyPhone": "string|null",
  "taxId": "string|null",
  "defaultCurrency": "EUR|USD|GBP",
  "defaultTaxRate": "number",
  "defaultPaymentTerms": "number",
  "language": "de|en",
  "invoicePrefix": "string",
  "smtpHost": "string|null",
  "smtpPort": "number",
  "smtpSecure": "boolean",
  "smtpUser": "string|null",
  "smtpPassword": "string|null", // Will be encrypted
  "stripeEnabled": "boolean",
  "stripePublicKey": "string|null",
  "stripeSecretKey": "string|null" // Will be encrypted
}

Response 200:
{
  "success": true,
  "data": { /* Updated settings */ }
}
```

### Upload Logo/Stamp
```http
POST /api/v1/settings/upload
Content-Type: multipart/form-data

FormData:
- file: File (image)
- type: "logo" | "stamp"

Response 200:
{
  "success": true,
  "data": {
    "url": "/uploads/[tenantId]/logo-[timestamp].png"
  }
}
```

### Test Email Configuration
```http
POST /api/v1/settings/test-email
Content-Type: application/json

{
  "to": "string"
}

Response 200:
{
  "success": true,
  "message": "Test email sent successfully"
}
```

### API Tokens

#### List API Tokens
```http
GET /api/v1/settings/api-tokens

Response 200:
{
  "success": true,
  "data": [
    {
      "id": "string",
      "name": "string",
      "lastUsed": "datetime|null",
      "createdAt": "datetime"
    }
  ]
}
```

#### Create API Token
```http
POST /api/v1/settings/api-tokens
Content-Type: application/json

{
  "name": "string"
}

Response 201:
{
  "success": true,
  "data": {
    "id": "string",
    "name": "string",
    "token": "string", // Only returned once!
    "createdAt": "datetime"
  }
}
```

#### Delete API Token
```http
DELETE /api/v1/settings/api-tokens/[id]

Response 200:
{
  "success": true,
  "message": "API token deleted successfully"
}
```

---

## Subscription

### Get Usage Stats
```http
GET /api/v1/subscription/usage

Response 200:
{
  "success": true,
  "data": {
    "plan": "free|pro_monthly|pro_yearly",
    "status": "FREE|ACTIVE|PAST_DUE|CANCELED|INCOMPLETE",
    "usage": {
      "invoices": {
        "current": "number",
        "limit": "number",
        "percentage": "number"
      },
      "clients": {
        "current": "number",
        "limit": "number",
        "percentage": "number"
      },
      "articles": {
        "current": "number",
        "limit": "number",
        "percentage": "number"
      }
    },
    "billingPeriodStart": "datetime"
  }
}
```

### Create Checkout Session
```http
POST /api/v1/subscription/checkout
Content-Type: application/json

{
  "priceType": "monthly|yearly"
}

Response 200:
{
  "success": true,
  "url": "https://checkout.stripe.com/..."
}
```

### Create Customer Portal Session
```http
GET /api/v1/subscription/portal

Response 200:
{
  "success": true,
  "url": "https://billing.stripe.com/..."
}
```

---

## Onboarding

### Complete Onboarding
```http
POST /api/v1/onboarding/complete
Content-Type: application/json

{
  "companyName": "string",
  "companyAddress": "string",
  "companyEmail": "string",
  "companyPhone": "string",
  "taxId": "string",
  "defaultCurrency": "EUR|USD|GBP",
  "defaultTaxRate": "number"
}

Response 200:
{
  "success": true,
  "data": { /* Updated settings */ }
}
```

### Get Onboarding Status
```http
GET /api/v1/onboarding/complete

Response 200:
{
  "success": true,
  "data": {
    "isOnboarded": "boolean"
  }
}
```

---

## Public Endpoints

### Health Check
```http
GET /api/health

Response 200:
{
  "status": "ok"
}
```

### Get Public Invoice (Payment Page)
```http
GET /api/pay/[token]

Response 200:
{
  "success": true,
  "data": {
    "invoice": { /* Invoice details */ },
    "tenant": {
      "companyName": "string",
      "companyAddress": "string",
      "companyEmail": "string",
      "companyPhone": "string"
    }
  }
}
```

### Record Public Payment
```http
POST /api/pay/[token]
Content-Type: application/json

{
  "amount": "number",
  "method": "BANK_TRANSFER|CREDIT_CARD|CASH|PAYPAL|STRIPE|OTHER",
  "reference": "string|null"
}

Response 200:
{
  "success": true,
  "data": { /* Payment confirmation */ }
}
```

### Get Uploaded Images
```http
GET /api/uploads/[...path]

Example: GET /api/uploads/tenant-123/logo-1234567890.png

Response 200:
Content-Type: image/png (or appropriate)
Cache-Control: public, max-age=31536000, immutable
Returns: Image file
```

---

## Error Responses

All API endpoints return consistent error responses:

```json
{
  "success": false,
  "error": "ERROR_CODE",
  "message": "Human-readable error message"
}
```

### Common HTTP Status Codes

- **200** - OK
- **201** - Created
- **400** - Bad Request
- **401** - Unauthorized
- **402** - Payment Required (Subscription limit reached)
- **404** - Not Found
- **500** - Internal Server Error

### Common Error Codes

- `UNAUTHORIZED` - Not authenticated
- `NOT_FOUND` - Resource not found
- `VALIDATION_ERROR` - Invalid request data
- `LIMIT_REACHED` - Subscription limit exceeded
- `EMAIL_FAILED` - Email sending failed
- `INVOICES_EXIST` - Cannot delete (foreign key constraint)

---

## Subscription Limits

### Free Plan (€0/month)
- 20 invoices per month
- 20 clients per month
- 20 articles per month

### Pro Plan (€3.99/month or €39.99/year)
- Unlimited invoices
- Unlimited clients
- Unlimited articles
- Logo & stamp on PDFs
- Priority support

Limits reset monthly on the billing anniversary date.

---

## Rate Limiting

Currently no rate limiting is enforced, but this may be added in future versions.

---

## Webhooks

### Stripe Subscription Webhook
```http
POST /api/webhooks/stripe-subscription
X-Stripe-Signature: [signature]

Events handled:
- customer.subscription.created
- customer.subscription.updated
- customer.subscription.deleted
- invoice.payment_succeeded
- invoice.payment_failed
```

---

## Notes for Mobile App Development

### Authentication Flow
1. Use POST `/api/auth/signin` to get session cookie
2. All subsequent requests use session cookie automatically
3. Check session with GET `/api/auth/session`
4. Logout with POST `/api/auth/signout`

### Image Handling
- Logo/Stamp URLs are relative: `/uploads/[tenantId]/[filename]`
- Base URL: `https://simpleinvoice.at/api/uploads/...`
- Images are cached with `max-age=31536000`

### PDF Generation
- Invoice PDFs include logo/stamp if configured
- PDFs are generated on-demand (not stored)
- Email attachments are automatically generated

### Subscription Enforcement
- API returns 402 status when limits exceeded
- Mobile app should handle this gracefully
- Show upgrade prompt to user

### Date Formats
- All dates in ISO 8601 format: `YYYY-MM-DDTHH:mm:ss.sssZ`
- Timezone: UTC

### Currency Support
- EUR, USD, GBP
- Amounts stored as Decimal (high precision)
- Always round to 2 decimal places for display

### Pagination
- Default: 10 items per page
- Max: 100 items per page
- Use `page` and `limit` query parameters

---

## Contact & Support

For API questions or issues:
- Email: support@simpleinvoice.at
- Documentation: https://simpleinvoice.at/docs
