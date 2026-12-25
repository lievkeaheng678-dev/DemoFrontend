export interface Customer {
  CustomerId: number | string
  CustomerName: string
  CompanyName: string
  Phone: string
  Email: string
  Address: string
}

export type CustomerPayload = Omit<Customer, "CustomerId">
