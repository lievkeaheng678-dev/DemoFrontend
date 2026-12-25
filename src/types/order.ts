export type PaymentMethod = "cash" | "card" | "qr" | "bank_transfer"

export type PaymentStatus = "paid" | "pending" | "refunded"

export type OrderStatus = "confirmed" | "processing" | "completed" | "cancelled"

export interface OrderCustomerInfo {
  customerId?: number | string
  name: string
  companyName?: string
  phone: string
  email: string
  address?: string
}

export interface OrderLineItem {
  itemId: number | string
  itemName: string
  description: string
  unitPrice: number
  quantity: number
  lineTotal: number
  imageUrl?: string | null
}

export interface SaleOrder {
  orderId: string
  orderNumber: string
  createdAt: string
  customer: OrderCustomerInfo
  items: OrderLineItem[]
  subtotal: number
  discountType: "percent" | "fixed"
  discountValue: number
  discountAmount: number
  total: number
  paymentMethod: PaymentMethod
  paymentStatus: PaymentStatus
  orderStatus: OrderStatus
  notes?: string
  source: "local-draft" | "backend"
}

export interface CreateOrderInput {
  customer: OrderCustomerInfo
  items: OrderLineItem[]
  subtotal: number
  discountType: "percent" | "fixed"
  discountValue: number
  discountAmount: number
  total: number
  paymentMethod: PaymentMethod
  notes?: string
}
