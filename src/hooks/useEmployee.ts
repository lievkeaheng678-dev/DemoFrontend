import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import {
  createEmployee,
  deleteEmployee,
  fetchEmployees,
  updateEmployee,
} from "@/services/employee.service"
import type { EmployeePayload } from "@/types/employee"

export const useEmployee = (search?: string, page = 1, limit = 10) => {
  return useQuery({
    queryKey: ["employees", search, page, limit],
    queryFn: () => fetchEmployees(search, page, limit),
  })
}

export const useCreateEmployee = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: createEmployee,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["employees"] })
    },
  })
}

export const useUpdateEmployee = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, request }: { id: number | string; request: EmployeePayload }) =>
      updateEmployee(id, request),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["employees"] })
    },
  })
}

export const useDeleteEmployee = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id }: { id: number | string }) => deleteEmployee(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["employees"] })
    },
  })
}
