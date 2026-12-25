import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { deleteUser, fetchUser } from "@/services/user.service"

export const useUser = (search?: string, page = 1, limit = 10) => {
  return useQuery({
    queryKey: ["users", search, page, limit],
    queryFn: () => fetchUser(search, page, limit),
  })
}

export const useDeleteUser = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: number | string) => deleteUser(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users"] })
    },
  })
}
