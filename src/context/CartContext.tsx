import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react"
import { toast } from "sonner"
import type { CartItem } from "@/types/cart"
import type { Item } from "@/types/item"
import { getItemPrice, getItemStock } from "@/utils/format"

const CART_STORAGE_KEY = "storefront_cart_v1"

export type DiscountType = "percent" | "fixed"

interface CartContextValue {
  items: CartItem[]
  itemCount: number
  uniqueCount: number
  subtotal: number
  discountType: DiscountType
  discountValue: number
  discountAmount: number
  total: number
  isCartOpen: boolean
  setIsCartOpen: (open: boolean) => void
  setDiscount: (type: DiscountType, value: number) => void
  clearDiscount: () => void
  addItem: (item: Item, quantity?: number, options?: { openDrawer?: boolean; silent?: boolean }) => void
  updateQuantity: (itemId: number | string, quantity: number) => void
  removeItem: (itemId: number | string) => void
  clearCart: () => void
  getItemQuantity: (itemId: number | string) => number
}

const CartContext = createContext<CartContextValue | null>(null)

function loadInitialCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.filter(
      (entry): entry is CartItem =>
        Boolean(entry) &&
        typeof entry === "object" &&
        "item" in entry &&
        "quantity" in entry &&
        Number(entry.quantity) > 0
    )
  } catch {
    return []
  }
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(loadInitialCart)
  const [isCartOpen, setIsCartOpen] = useState(false)
  const [discountType, setDiscountType] = useState<DiscountType>("percent")
  const [discountValue, setDiscountValue] = useState<number>(0)

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items))
    } catch {
      // Ignore storage errors
    }
  }, [items])

  const addItem = useCallback(
    (
      item: Item,
      quantity = 1,
      options?: { openDrawer?: boolean; silent?: boolean }
    ) => {
      const stock = getItemStock(item)
      if (stock <= 0) {
        toast.error(`${item.ItemName} is currently out of stock`)
        return
      }

      const qtyToAdd = Math.max(1, Math.floor(quantity))
      let capped = false

      setItems((prev) => {
        const idx = prev.findIndex((entry) => String(entry.item.ItemId) === String(item.ItemId))
        if (idx >= 0) {
          const existing = prev[idx]
          const nextQty = existing.quantity + qtyToAdd
          if (nextQty > stock) {
            capped = true
          }
          const updated = [...prev]
          updated[idx] = {
            item,
            quantity: Math.min(nextQty, stock),
          }
          return updated
        }

        if (qtyToAdd > stock) {
          capped = true
        }
        return [...prev, { item, quantity: Math.min(qtyToAdd, stock) }]
      })

      if (!options?.silent) {
        if (capped) {
          toast.warning(`Maximum available stock (${stock}) reached for ${item.ItemName}`)
        } else {
          toast.success(`Added ${item.ItemName} to cart`)
        }
      }

      if (options?.openDrawer) {
        setIsCartOpen(true)
      }
    },
    []
  )

  const updateQuantity = useCallback((itemId: number | string, quantity: number) => {
    const nextQty = Math.floor(quantity)
    if (nextQty <= 0) {
      setItems((prev) => prev.filter((entry) => String(entry.item.ItemId) !== String(itemId)))
      return
    }

    setItems((prev) =>
      prev.map((entry) => {
        if (String(entry.item.ItemId) !== String(itemId)) return entry
        const stock = getItemStock(entry.item)
        if (stock > 0 && nextQty > stock) {
          toast.warning(`Only ${stock} available in stock`)
          return { ...entry, quantity: stock }
        }
        return { ...entry, quantity: nextQty }
      })
    )
  }, [])

  const removeItem = useCallback((itemId: number | string) => {
    setItems((prev) => prev.filter((entry) => String(entry.item.ItemId) !== String(itemId)))
  }, [])

  const clearCart = useCallback(() => {
    setItems([])
    setDiscountValue(0)
  }, [])

  const setDiscount = useCallback((type: DiscountType, value: number) => {
    setDiscountType(type)
    const safe = Number.isFinite(value) ? Math.max(0, value) : 0
    setDiscountValue(type === "percent" ? Math.min(100, safe) : safe)
  }, [])

  const clearDiscount = useCallback(() => {
    setDiscountValue(0)
  }, [])

  const getItemQuantity = useCallback(
    (itemId: number | string) => {
      const found = items.find((entry) => String(entry.item.ItemId) === String(itemId))
      return found?.quantity ?? 0
    },
    [items]
  )

  const totals = useMemo(() => {
    const itemCount = items.reduce((sum, entry) => sum + entry.quantity, 0)
    const subtotal = items.reduce(
      (sum, entry) => sum + getItemPrice(entry.item) * entry.quantity,
      0
    )
    const rawDiscount =
      discountType === "percent" ? subtotal * (discountValue / 100) : discountValue
    const discountAmount = Math.min(subtotal, Math.max(0, rawDiscount))
    const total = Math.max(0, subtotal - discountAmount)
    return { itemCount, uniqueCount: items.length, subtotal, discountAmount, total }
  }, [items, discountType, discountValue])

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      itemCount: totals.itemCount,
      uniqueCount: totals.uniqueCount,
      subtotal: totals.subtotal,
      discountType,
      discountValue,
      discountAmount: totals.discountAmount,
      total: totals.total,
      isCartOpen,
      setIsCartOpen,
      setDiscount,
      clearDiscount,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
      getItemQuantity,
    }),
    [
      items,
      totals,
      discountType,
      discountValue,
      isCartOpen,
      setDiscount,
      clearDiscount,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
      getItemQuantity,
    ]
  )

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext)
  if (!ctx) {
    throw new Error("useCart must be used within a CartProvider")
  }
  return ctx
}
