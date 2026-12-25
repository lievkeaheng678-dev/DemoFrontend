import { useMemo, useState } from "react"
import { PlusIcon } from "lucide-react"
import { toast } from "sonner"
import { useDebounce } from "use-debounce"
import { ConfirmDeleteDialog } from "@/components/shared/ConfirmDeleteDialog"
import { DataTable } from "@/components/shared/DataTable"
import { PageHeader } from "@/components/shared/PageHeader"
import { SearchToolbar } from "@/components/shared/SearchToolbar"
import { Button } from "@/components/ui/button"
import { columns } from "@/employees/columns"
import { EmployeeForm } from "@/employees/EmployeeForm"
import { useDeleteEmployee, useEmployee } from "@/hooks/useEmployee"
import { getErrorMessage } from "@/services/lib/axios"
import type { Employee as EmployeeType } from "@/types/employee"

export default function Employee() {
  const [openEmployee, setOpenEmployee] = useState(false)
  const [searchInput, setSearchInput] = useState("")
  const [page, setPage] = useState(1)
  const [limit, setLimit] = useState(10)
  const [selectedEmployee, setSelectedEmployee] = useState<EmployeeType | undefined>()
  const [isDeleteOpen, setIsDeleteOpen] = useState(false)

  const [debouncedSearch] = useDebounce(searchInput.trim(), 400)
  const query = useEmployee(debouncedSearch, page, limit)
  const { mutate: deleteEmployeeMutate, isPending: isDeleting } = useDeleteEmployee()

  const handleSearchChange = (value: string) => {
    setSearchInput(value)
    setPage(1)
  }

  const handleCreate = () => {
    setSelectedEmployee(undefined)
    setOpenEmployee(true)
  }

  const handleEdit = (employee: EmployeeType) => {
    setSelectedEmployee(employee)
    setOpenEmployee(true)
  }

  const handleDelete = (employee: EmployeeType) => {
    setSelectedEmployee(employee)
    setIsDeleteOpen(true)
  }

  const handleFormOpenChange = (open: boolean) => {
    setOpenEmployee(open)
    if (!open) setSelectedEmployee(undefined)
  }

  const confirmDelete = () => {
    if (!selectedEmployee?.EmployeeId) {
      toast.error("Invalid employee ID")
      return
    }

    deleteEmployeeMutate(
      { id: selectedEmployee.EmployeeId },
      {
        onSuccess: () => {
          toast.success("Employee deleted successfully")
          setIsDeleteOpen(false)
          setSelectedEmployee(undefined)
        },
        onError: (error) => {
          toast.error(getErrorMessage(error, "Failed to delete employee"))
        },
      }
    )
  }

  const tableColumns = useMemo(
    () => columns({ onEdit: handleEdit, onDelete: handleDelete }),
    []
  )

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="Employees"
        description="Manage employee profiles, roles, and hiring information."
        actions={
          <Button onClick={handleCreate}>
            <PlusIcon className="size-4" />
            Add Employee
          </Button>
        }
      />

      <SearchToolbar
        value={searchInput}
        onChange={handleSearchChange}
        placeholder="Search employees..."
        onRefresh={() => query.refetch()}
        isFetching={query.isFetching}
      />

      <DataTable
        columns={tableColumns}
        data={query.data?.data ?? []}
        isLoading={query.isLoading}
        isFetching={query.isFetching}
        isError={query.isError}
        errorMessage={query.isError ? getErrorMessage(query.error, "Failed to load employees.") : undefined}
        onRetry={() => query.refetch()}
        emptyMessage={
          debouncedSearch ? `No employees match "${debouncedSearch}".` : "No employees yet."
        }
        pagination={
          query.data?.pagination ?? {
            currentPage: page,
            limit,
            total: query.data?.data?.length ?? 0,
            totalPages: 1,
          }
        }
        onPageChange={setPage}
        onLimitChange={(nextLimit) => {
          setLimit(nextLimit)
          setPage(1)
        }}
      />

      <EmployeeForm
        openEmployee={openEmployee}
        setOpenEmployee={handleFormOpenChange}
        employee={selectedEmployee}
      />

      <ConfirmDeleteDialog
        open={isDeleteOpen}
        onOpenChange={setIsDeleteOpen}
        title={`Delete ${selectedEmployee?.EmployeeName || "employee"}?`}
        description="This action cannot be undone. This will permanently delete this employee record."
        isDeleting={isDeleting}
        onConfirm={confirmDelete}
      />
    </div>
  )
}
