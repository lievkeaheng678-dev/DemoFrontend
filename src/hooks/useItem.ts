import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import {
  createItem,
  deleteItems,
  fetchItems,
  updateItems,
   uploadItemImage ,
} from "@/services/item.service"
import type { ItemPayload } from "@/types/item"

export const useItems = (search?: string, page = 1, limit = 10) => {
  return useQuery({
    queryKey: ["items", search, page, limit],
    queryFn: () => fetchItems(search, page, limit),
  })
}

export const useCreateItem = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (request: ItemPayload) => createItem(request),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["items"] })
    },
  })
}

export const useUpdateItem = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, request }: { id: number | string; request: Partial<ItemPayload> }) =>
      updateItems(id, request),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["items"] })
    },
  })
}

export const useDeleteItem = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id }: { id: number | string }) => deleteItems(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["items"] })
    },
  })
}
export const useUploadItemImage = () => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, request }: { id: number | string; request: File }) =>
       uploadItemImage (id, request),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["items"] })
    },
  })
}