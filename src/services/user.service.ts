import api from "@/services/lib/axios"
import type { ApiListResponse, ApiResponse } from "@/types/api"
import type { User } from "@/types/user"

export const fetchUser = async (
  search?: string,
  page = 1,
  limit = 10
): Promise<ApiListResponse<User>> => {
  const { data } = await api.get<ApiListResponse<User>>("/api/v1/users", {
    params: { search: search || undefined, page, limit },
  })
  return data
}

export const deleteUser = async (id: number | string): Promise<ApiResponse<unknown>> => {
  const { data } = await api.delete<ApiResponse<unknown>>(`/api/v1/users/${id}`)
  return data
}
