import type { Item } from "@/types/item"

export interface CartItem {
  item: Item
  quantity: number
}

export interface CartTotals {
  itemCount: number
  uniqueCount: number
  subtotal: number
  discountAmount: number
  discountRate: number
  total: number
}
