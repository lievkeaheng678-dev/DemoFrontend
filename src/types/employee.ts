export interface Employee {
  EmployeeId: number | string
  EmployeeName: string
  Sex: boolean | string
  DoB: string
  Address: string
  NumberOfChildren: string | number
  HiredDate: string
  Position: string
}

export interface EmployeePayload {
  EmployeeName: string
  Sex: boolean
  DoB: string
  Address: string
  NumberOfChildren: string
  HiredDate: string
  Position: string
}
