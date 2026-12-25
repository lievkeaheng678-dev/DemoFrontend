import type { CreateOrderInput, SaleOrder } from "@/types/order"

const ORDERS_STORAGE_KEY = "storefront_orders_v1"

function readStoredOrders(): SaleOrder[] {
  try {
    const raw = localStorage.getItem(ORDERS_STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? (parsed as SaleOrder[]) : []
  } catch {
    return []
  }
}

function writeStoredOrders(orders: SaleOrder[]) {
  try {
    localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders))
  } catch {
    // Ignore storage quota errors silently
  }
}

function generateOrderNumber(): string {
  const now = new Date()
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, "0")
  const d = String(now.getDate()).padStart(2, "0")
  const suffix = Math.floor(1000 + Math.random() * 9000)
  return `ORD-${y}${m}${d}-${suffix}`
}

function generateOrderId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID()
  }
  return `ord_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`
}

/**
 * NOTE: No backend Sales/Orders endpoint is configured in this repository yet.
 * Orders are persisted locally behind this async service boundary so switching
 * to your real `/api/v1/sales` (or `/api/v1/orders`) endpoint only requires
 * updating the functions inside this file.
 */
export async function fetchOrders(): Promise<SaleOrder[]> {
  return readStoredOrders().sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  )
}

export async function fetchOrderById(orderId: string): Promise<SaleOrder | null> {
  const orders = readStoredOrders()
  return (
    orders.find(
      (order) => order.orderId === orderId || order.orderNumber === orderId
    ) ?? null
  )
}

export async function createOrder(input: CreateOrderInput): Promise<SaleOrder> {
  const order: SaleOrder = {
    orderId: generateOrderId(),
    orderNumber: generateOrderNumber(),
    createdAt: new Date().toISOString(),
    customer: input.customer,
    items: input.items,
    subtotal: input.subtotal,
    discountType: input.discountType,
    discountValue: input.discountValue,
    discountAmount: input.discountAmount,
    total: input.total,
    paymentMethod: input.paymentMethod,
    paymentStatus: input.paymentMethod === "bank_transfer" ? "pending" : "paid",
    orderStatus: "confirmed",
    notes: input.notes,
    source: "local-draft",
  }

  const existing = readStoredOrders()
  writeStoredOrders([order, ...existing])
  return order
}
