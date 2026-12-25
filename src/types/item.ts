export interface ItemCategoryRef {
  id?: number | string
  name: string
}

export interface ItemImageRef {
  imageUrl: string
}

export interface Item {
  ItemId: number | string
  ItemName: string
  Description: string
  Quantity: number | string
  SalePrice: number | string
  isActive?: boolean
  imageUrl?: string | null
  ImageUrl?: string | null
  images?: Array<string | ItemImageRef>
  category?: string | ItemCategoryRef | null
  Category?: string | ItemCategoryRef | null
  CategoryName?: string | null
  createdAt?: string
}

export interface ItemPayload {
  ItemName: string
  Description: string
  Quantity: number
  SalePrice: string
}
