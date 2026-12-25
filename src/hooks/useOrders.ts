import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { createOrder, fetchOrderById, fetchOrders } from "@/services/order.service"
import type { CreateOrderInput } from "@/types/order"

export const useOrders = () => {
  return useQuery({
    queryKey: ["orders"],
    queryFn: () => fetchOrders(),
  })
}

export const useOrder = (orderId?: string) => {
  return useQuery({
    queryKey: ["orders", orderId],
    queryFn: () => fetchOrderById(orderId ?? ""),
    enabled: Boolean(orderId),
  })
}

export const useCreateOrder = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: CreateOrderInput) => createOrder(input),
    onSuccess: (created) => {
      queryClient.invalidateQueries({ queryKey: ["orders"] })
      queryClient.setQueryData(["orders", created.orderId], created)
    },
  })
}
