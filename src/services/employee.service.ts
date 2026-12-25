import api from "@/services/lib/axios"
import type { ApiListResponse, ApiResponse } from "@/types/api"
import type { Employee, EmployeePayload } from "@/types/employee"

export const fetchEmployees = async (
  search?: string,
  page = 1,
  limit = 10
): Promise<ApiListResponse<Employee>> => {
  const { data } = await api.get<ApiListResponse<Employee>>("/api/v1/employees", {
    params: { search: search || undefined, page, limit },
  })
  return data
}

export const createEmployee = async (
  request: EmployeePayload
): Promise<ApiResponse<Employee>> => {
  const { data } = await api.post<ApiResponse<Employee>>("/api/v1/employees", request)
  return data
}

export const updateEmployee = async (
  id: number | string,
  request: EmployeePayload
): Promise<ApiResponse<Employee>> => {
  const { data } = await api.put<ApiResponse<Employee>>(`/api/v1/employees/${id}`, request)
  return data
}

export const deleteEmployee = async (id: number | string): Promise<ApiResponse<unknown>> => {
  const { data } = await api.delete<ApiResponse<unknown>>(`/api/v1/employees/${id}`)
  return data
}
