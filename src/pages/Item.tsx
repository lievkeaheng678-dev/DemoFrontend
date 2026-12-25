import { useMemo, useState } from "react"
import { PlusIcon } from "lucide-react"
import { toast } from "sonner"
import { useDebounce } from "use-debounce"
import { DataTable } from "@/components/shared/DataTable"
import { PageHeader } from "@/components/shared/PageHeader"
import { SearchToolbar } from "@/components/shared/SearchToolbar"
import { Button } from "@/components/ui/button"
import { useDeleteItem, useItems } from "@/hooks/useItem"
import { columns } from "@/items/columns"
import ConfirmDelete from "@/items/confirmDelete"
import { ItemForm } from "@/items/ItemForm"
import { getErrorMessage } from "@/services/lib/axios"
import type { Item as ItemType } from "@/types/item"

export default function Item() {
  const [searchInput, setSearchInput] = useState("")
  const [selectedItem, setSelectedItem] = useState<ItemType | undefined>()
  const [isDeleteOpen, setIsDeleteOpen] = useState(false)
  const [openItem, setOpenItem] = useState(false)
  const [page, setPage] = useState(1)
  const [limit, setLimit] = useState(10)

  const [debouncedSearch] = useDebounce(searchInput.trim(), 400)
  const query = useItems(debouncedSearch, page, limit)
  const { mutate: deleteItemMutate, isPending: isDeleting } = useDeleteItem()

  const handleSearchChange = (value: string) => {
    setSearchInput(value)
    setPage(1)
  }

  const handleCreate = () => {
    setSelectedItem(undefined)
    setOpenItem(true)
  }

  const handleEdit = (item: ItemType) => {
    setSelectedItem(item)
    setOpenItem(true)
  }

  const handleDelete = (item: ItemType) => {
    setSelectedItem(item)
    setIsDeleteOpen(true)
  }

  const handleFormOpenChange = (open: boolean) => {
    setOpenItem(open)
    if (!open) setSelectedItem(undefined)
  }

  const confirmDelete = () => {
    if (!selectedItem?.ItemId) {
      toast.error("Invalid item ID")
      return
    }

    deleteItemMutate(
      { id: selectedItem.ItemId },
      {
        onSuccess: () => {
          toast.success("Item deleted successfully")
          setIsDeleteOpen(false)
          setSelectedItem(undefined)
        },
        onError: (error) => {
          toast.error(getErrorMessage(error, "Failed to delete item"))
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
        title="Items"
        description="Track items for sale, stock levels, and pricing."
        actions={
          <Button onClick={handleCreate}>
            <PlusIcon className="size-4" />
            New Item
          </Button>
        }
      />

      <SearchToolbar
        value={searchInput}
        onChange={handleSearchChange}
        placeholder="Search items..."
        onRefresh={() => query.refetch()}
        isFetching={query.isFetching}
      />

      <DataTable
        columns={tableColumns}
        data={query.data?.data ?? []}
        isLoading={query.isLoading}
        isFetching={query.isFetching}
        isError={query.isError}
        errorMessage={query.isError ? getErrorMessage(query.error, "Failed to load items.") : undefined}
        onRetry={() => query.refetch()}
        emptyMessage={
          debouncedSearch ? `No items match "${debouncedSearch}".` : "No items yet."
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

      <ItemForm
        openItem={openItem}
        setOpenItem={handleFormOpenChange}
        item={selectedItem}
      />

      <ConfirmDelete
        isOpen={isDeleteOpen}
        setIsOpen={setIsDeleteOpen}
        item={selectedItem}
        isDeleting={isDeleting}
        confirmDelete={confirmDelete}
      />
    </div>
  )
}
