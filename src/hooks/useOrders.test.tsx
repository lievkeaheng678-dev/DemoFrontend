import { describe, expect, it, vi, beforeEach } from "vitest"
import { renderHook, waitFor } from "@testing-library/react"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import React from "react"
import { useOrders, useOrder } from "@/hooks/useOrders"

vi.mock("@/services/order.service", () => ({
  fetchOrders: vi.fn(),
  fetchOrderById: vi.fn(),
  createOrder: vi.fn(),
}))

import { fetchOrders, fetchOrderById } from "@/services/order.service"

const wrapper = ({ children }: { children: React.ReactNode }) => {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  return <QueryClientProvider client={qc}>{children}</QueryClientProvider>
}

describe("useOrders", () => {
  beforeEach(() => vi.clearAllMocks())

  it("calls fetchOrders and returns data", async () => {
    vi.mocked(fetchOrders).mockResolvedValue([])
    const { result } = renderHook(() => useOrders(), { wrapper })
    await waitFor(() => expect(result.current.isSuccess).toBe(true))
    expect(fetchOrders).toHaveBeenCalled()
    expect(result.current.data).toEqual([])
  })

  it("useOrder disabled when no id", () => {
    const { result } = renderHook(() => useOrder(), { wrapper })
    expect(result.current.fetchStatus).toBe("idle")
    expect(fetchOrderById).not.toHaveBeenCalled()
  })

  it("useOrder fetches by id", async () => {
    vi.mocked(fetchOrderById).mockResolvedValue(null)
    const { result } = renderHook(() => useOrder("abc"), { wrapper })
    await waitFor(() => expect(result.current.isSuccess).toBe(true))
    expect(fetchOrderById).toHaveBeenCalledWith("abc")
  })
})
