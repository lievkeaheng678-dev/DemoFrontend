import { useMemo, useState } from "react"
import { PlusIcon } from "lucide-react"
import { toast } from "sonner"
import { useDebounce } from "use-debounce"
import { DataTable } from "@/components/shared/DataTable"
import { PageHeader } from "@/components/shared/PageHeader"
import { SearchToolbar } from "@/components/shared/SearchToolbar"
import { Button } from "@/components/ui/button"
import { columns } from "@/customers/columns"
import ConfirmDelete from "@/customers/confirmDelete"
import { CustomerForm } from "@/customers/CustomerForm"
import { useCustomer, useDeleteCustomer } from "@/hooks/useCustomer"
import { getErrorMessage } from "@/services/lib/axios"
import type { Customer as CustomerType } from "@/types/customer"

export default function Customer() {
  const [openCustomer, setOpenCustomer] = useState(false)
  const [searchInput, setSearchInput] = useState("")
  const [page, setPage] = useState(1)
  const [limit, setLimit] = useState(10)
  const [selectedCustomer, setSelectedCustomer] = useState<CustomerType | undefined>()
  const [isDeleteOpen, setIsDeleteOpen] = useState(false)

  const [debouncedSearch] = useDebounce(searchInput.trim(), 400)
  const query = useCustomer(debouncedSearch, page, limit)
  const { mutate: deleteCustomerMutate, isPending: isDeleting } = useDeleteCustomer()

  const handleSearchChange = (value: string) => {
    setSearchInput(value)
    setPage(1)
  }

  const handleCreate = () => {
    setSelectedCustomer(undefined)
    setOpenCustomer(true)
  }

  const handleEdit = (customer: CustomerType) => {
    setSelectedCustomer(customer)
    setOpenCustomer(true)
  }

  const handleDelete = (customer: CustomerType) => {
    setSelectedCustomer(customer)
    setIsDeleteOpen(true)
  }

  const handleFormOpenChange = (open: boolean) => {
    setOpenCustomer(open)
    if (!open) setSelectedCustomer(undefined)
  }

  const confirmDelete = () => {
    if (!selectedCustomer?.CustomerId) {
      toast.error("Invalid customer ID")
      return
    }

    deleteCustomerMutate(selectedCustomer.CustomerId, {
      onSuccess: () => {
        toast.success("Customer deleted successfully")
        setIsDeleteOpen(false)
        setSelectedCustomer(undefined)
      },
      onError: (error) => {
        toast.error(getErrorMessage(error, "Failed to delete customer"))
      },
    })
  }

  const tableColumns = useMemo(
    () => columns({ onEdit: handleEdit, onDelete: handleDelete }),
    []
  )

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="Customers"
        description="Manage customer accounts, companies, and contact information."
        actions={
          <Button onClick={handleCreate}>
            <PlusIcon className="size-4" />
            New Customer
          </Button>
        }
      />

      <SearchToolbar
        value={searchInput}
        onChange={handleSearchChange}
        placeholder="Search customers..."
        onRefresh={() => query.refetch()}
        isFetching={query.isFetching}
      />

      <DataTable
        columns={tableColumns}
        data={query.data?.data ?? []}
        isLoading={query.isLoading}
        isFetching={query.isFetching}
        isError={query.isError}
        errorMessage={query.isError ? getErrorMessage(query.error, "Failed to load customers.") : undefined}
        onRetry={() => query.refetch()}
        emptyMessage={
          debouncedSearch ? `No customers match "${debouncedSearch}".` : "No customers yet."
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

      <CustomerForm
        openCustomer={openCustomer}
        setOpenCustomer={handleFormOpenChange}
        customer={selectedCustomer}
      />

      <ConfirmDelete
        isOpen={isDeleteOpen}
        setIsOpen={setIsDeleteOpen}
        customer={selectedCustomer}
        isDeleting={isDeleting}
        confirmDelete={confirmDelete}
      />
    </div>
  )
}
