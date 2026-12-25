import { describe, expect, it, vi, beforeEach } from "vitest"
import { renderHook, act } from "@testing-library/react"
import { CartProvider, useCart } from "@/context/CartContext"
import type { Item } from "@/types/item"

vi.mock("sonner", () => ({
  toast: { success: vi.fn(), error: vi.fn(), warning: vi.fn() },
}))

const makeItem = (overrides: Partial<Item> = {}): Item => ({
  ItemId: 1,
  ItemName: "Widget",
  Description: "",
  Quantity: 10,
  SalePrice: 5,
  ...overrides,
})

describe("CartContext", () => {
  beforeEach(() => {
    localStorage.clear()
    vi.clearAllMocks()
  })

  it("throws when useCart used outside provider", () => {
    expect(() => renderHook(() => useCart())).toThrow(/CartProvider/)
  })

  it("adds item and computes totals", () => {
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <CartProvider>{children}</CartProvider>
    )
    const { result } = renderHook(() => useCart(), { wrapper })
    act(() => result.current.addItem(makeItem(), 2))
    expect(result.current.uniqueCount).toBe(1)
    expect(result.current.itemCount).toBe(2)
    expect(result.current.subtotal).toBe(10)
    expect(result.current.total).toBe(10)
  })

  it("caps quantity at stock", () => {
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <CartProvider>{children}</CartProvider>
    )
    const { result } = renderHook(() => useCart(), { wrapper })
    act(() => result.current.addItem(makeItem({ Quantity: 3 }), 5))
    expect(result.current.itemCount).toBe(3)
  })

  it("does not add out-of-stock items", () => {
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <CartProvider>{children}</CartProvider>
    )
    const { result } = renderHook(() => useCart(), { wrapper })
    act(() => result.current.addItem(makeItem({ Quantity: 0 })))
    expect(result.current.uniqueCount).toBe(0)
  })

  it("applies percent discount capped at 100", () => {
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <CartProvider>{children}</CartProvider>
    )
    const { result } = renderHook(() => useCart(), { wrapper })
    act(() => result.current.addItem(makeItem(), 1))
    act(() => result.current.setDiscount("percent", 200))
    expect(result.current.discountValue).toBe(100)
    expect(result.current.discountAmount).toBe(5)
    expect(result.current.total).toBe(0)
  })

  it("applies fixed discount clamped to subtotal", () => {
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <CartProvider>{children}</CartProvider>
    )
    const { result } = renderHook(() => useCart(), { wrapper })
    act(() => result.current.addItem(makeItem(), 1))
    act(() => result.current.setDiscount("fixed", 100))
    expect(result.current.discountAmount).toBe(5)
    expect(result.current.total).toBe(0)
  })

  it("updateQuantity removes item when 0", () => {
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <CartProvider>{children}</CartProvider>
    )
    const { result } = renderHook(() => useCart(), { wrapper })
    act(() => result.current.addItem(makeItem(), 1))
    act(() => result.current.updateQuantity(1, 0))
    expect(result.current.uniqueCount).toBe(0)
  })

  it("clearCart resets items and discount", () => {
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <CartProvider>{children}</CartProvider>
    )
    const { result } = renderHook(() => useCart(), { wrapper })
    act(() => result.current.addItem(makeItem(), 1))
    act(() => result.current.setDiscount("fixed", 2))
    act(() => result.current.clearCart())
    expect(result.current.uniqueCount).toBe(0)
    expect(result.current.discountValue).toBe(0)
  })

  it("persists cart to localStorage", () => {
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <CartProvider>{children}</CartProvider>
    )
    const { result } = renderHook(() => useCart(), { wrapper })
    act(() => result.current.addItem(makeItem(), 1))
    const stored = JSON.parse(localStorage.getItem("storefront_cart_v1")!)
    expect(stored).toHaveLength(1)
  })
})
