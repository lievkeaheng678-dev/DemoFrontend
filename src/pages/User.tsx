import { useMemo, useState } from "react"
import { toast } from "sonner"
import { useDebounce } from "use-debounce"
import { ConfirmDeleteDialog } from "@/components/shared/ConfirmDeleteDialog"
import { DataTable } from "@/components/shared/DataTable"
import { PageHeader } from "@/components/shared/PageHeader"
import { SearchToolbar } from "@/components/shared/SearchToolbar"
import { useDeleteUser, useUser } from "@/hooks/useUser"
import { getErrorMessage } from "@/services/lib/axios"
import type { User as UserType } from "@/types/user"
import { columns } from "@/users/columns"

export default function User() {
  const [searchInput, setSearchInput] = useState("")
  const [selectedUser, setSelectedUser] = useState<UserType | undefined>()
  const [isDeleteOpen, setIsDeleteOpen] = useState(false)
  const [page, setPage] = useState(1)
  const [limit, setLimit] = useState(10)

  const [debouncedSearch] = useDebounce(searchInput.trim(), 400)
  const query = useUser(debouncedSearch, page, limit)
  const { mutate: deleteUserMutate, isPending: isDeleting } = useDeleteUser()

  const handleSearchChange = (value: string) => {
    setSearchInput(value)
    setPage(1)
  }

  const handleDelete = (user: UserType) => {
    setSelectedUser(user)
    setIsDeleteOpen(true)
  }

  const confirmDelete = () => {
    if (!selectedUser?.UserId) {
      toast.error("Invalid user ID")
      return
    }

    deleteUserMutate(selectedUser.UserId, {
      onSuccess: () => {
        toast.success("User deleted successfully")
        setIsDeleteOpen(false)
        setSelectedUser(undefined)
      },
      onError: (error) => {
        toast.error(getErrorMessage(error, "Failed to delete user"))
      },
    })
  }

  const tableColumns = useMemo(() => columns({ onDelete: handleDelete }), [])

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="Users"
        description="View registered accounts and manage user access."
      />

      <SearchToolbar
        value={searchInput}
        onChange={handleSearchChange}
        placeholder="Search users..."
        onRefresh={() => query.refetch()}
        isFetching={query.isFetching}
      />

      <DataTable
        columns={tableColumns}
        data={query.data?.data ?? []}
        isLoading={query.isLoading}
        isFetching={query.isFetching}
        isError={query.isError}
        errorMessage={query.isError ? getErrorMessage(query.error, "Failed to load users.") : undefined}
        onRetry={() => query.refetch()}
        emptyMessage={
          debouncedSearch ? `No users match "${debouncedSearch}".` : "No users found."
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

      <ConfirmDeleteDialog
        open={isDeleteOpen}
        onOpenChange={setIsDeleteOpen}
        title={`Delete ${selectedUser ? `${selectedUser.firstName} ${selectedUser.lastName}` : "user"}?`}
        description="This action cannot be undone. This will permanently delete this user account."
        isDeleting={isDeleting}
        onConfirm={confirmDelete}
      />
    </div>
  )
}
