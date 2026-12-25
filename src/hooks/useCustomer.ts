import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import {
  createCustomer,
  deleteCustomer,
  fetchCustomer,
  updateCustomer,
} from "@/services/customer.service"
import type { CustomerPayload } from "@/types/customer"

export const useCustomer = (search?: string, page = 1, limit = 10) => {
  return useQuery({
    queryKey: ["customers", search, page, limit],
    queryFn: () => fetchCustomer(search, page, limit),
  })
}

export const useCreateCustomer = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: createCustomer,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["customers"] })
    },
  })
}

export const useUpdateCustomer = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, request }: { id: number | string; request: CustomerPayload }) =>
      updateCustomer(id, request),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["customers"] })
    },
  })
}

export const useDeleteCustomer = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: number | string) => deleteCustomer(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["customers"] })
    },
  })
}
