export interface PaginationMeta {
  currentPage: number
  limit: number
  total: number
  totalPages: number
  nextPage?: number | null
  prevPage?: number | null
}

export interface ApiListResponse<T> {
  message?: string
  data: T[]
  pagination: PaginationMeta
}

export interface ApiResponse<T> {
  message?: string
  data: T
}
