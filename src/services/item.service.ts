import api from "@/services/lib/axios"
import type { ApiListResponse, ApiResponse } from "@/types/api"
import type { Item, ItemPayload } from "@/types/item"

export const fetchItems = async (
  search?: string,
  page = 1,
  limit = 10
): Promise<ApiListResponse<Item>> => {
  const { data } = await api.get<ApiListResponse<Item>>("/api/v1/items", {
    params: { page, search: search || undefined, limit },
  })
  return data
}

export const createItem = async (request: ItemPayload): Promise<ApiResponse<Item>> => {
  const { data } = await api.post<ApiResponse<Item>>("/api/v1/items", request)
  return data
}

export const updateItems = async (
  id: number | string,
  request: Partial<ItemPayload>
): Promise<ApiResponse<Item>> => {
  const { data } = await api.put<ApiResponse<Item>>(`/api/v1/items/${id}`, request)
  return data
}

export const uploadItemImage = async (id: number | string, file: File) => {
  const formData = new FormData()
  formData.append("file", file)

  const { data } = await api.post<ApiResponse<Item>>(
    `/api/v1/items/${id}/upload`,
    formData
  )
  return data
}

export const deleteItems = async (id: number | string): Promise<ApiResponse<unknown>> => {
  const { data } = await api.delete<ApiResponse<unknown>>(`/api/v1/items/${id}`)
  return data
}
