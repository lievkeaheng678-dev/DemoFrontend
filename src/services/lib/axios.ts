import axios from "axios"
import { getAccessToken, removeAccessToken } from "@/utils/tokenStorage"

const apiUrl = import.meta.env.VITE_API_URL

const api = axios.create({
  baseURL: apiUrl,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 15000,
})

api.interceptors.request.use(
  (config) => {
    const token = getAccessToken()
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    if (config.data instanceof FormData) {
      // Let the browser set multipart/form-data with the proper boundary
      config.headers.delete("Content-Type")
    }
    return config
  },
  (error) => Promise.reject(error)
)

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (
      axios.isAxiosError(error) &&
      error.response?.status === 401 &&
      !error.config?.url?.includes("/api/v1/auth/login")
    ) {
      removeAccessToken()
      if (
        window.location.pathname.startsWith("/admin") &&
        window.location.pathname !== "/login"
      ) {
        window.location.href = "/login"
      }
    }
    return Promise.reject(error)
  }
)

export const getErrorMessage = (error: unknown, fallback = "Something went wrong") => {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as { message?: string; error?: string } | undefined
    return data?.message || data?.error || error.message || fallback
  }
  if (error instanceof Error) {
    return error.message || fallback
  }
  return fallback
}

export default api
