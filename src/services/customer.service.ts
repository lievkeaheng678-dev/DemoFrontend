import api from "@/services/lib/axios"
import type { ApiListResponse, ApiResponse } from "@/types/api"
import type { Customer, CustomerPayload } from "@/types/customer"

export const fetchCustomer = async (
  search?: string,
  page = 1,
  limit = 10
): Promise<ApiListResponse<Customer>> => {
  const { data } = await api.get<ApiListResponse<Customer>>("/api/v1/customers", {
    params: { search: search || undefined, page, limit },
  })
  return data
}

export const createCustomer = async (
  request: CustomerPayload
): Promise<ApiResponse<Customer>> => {
  const { data } = await api.post<ApiResponse<Customer>>("/api/v1/customers", request)
  return data
}

export const updateCustomer = async (
  id: number | string,
  request: CustomerPayload
): Promise<ApiResponse<Customer>> => {
  const { data } = await api.put<ApiResponse<Customer>>(`/api/v1/customers/${id}`, request)
  return data
}

export const deleteCustomer = async (id: number | string): Promise<ApiResponse<unknown>> => {
  const { data } = await api.delete<ApiResponse<unknown>>(`/api/v1/customers/${id}`)
  return data
}
