import api from "@/services/lib/axios"
import type { ApiResponse } from "@/types/api"

export interface LoginPayload {
  email: string
  password: string
}

export const authLogin = async (request: LoginPayload): Promise<ApiResponse<string>> => {
  const { data } = await api.post<ApiResponse<string>>("/api/v1/auth/login", request)
  return data
}
