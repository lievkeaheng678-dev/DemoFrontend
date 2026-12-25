import { ConfirmDeleteDialog } from "@/components/shared/ConfirmDeleteDialog"
import type { Item } from "@/types/item"

interface Props {
  isOpen: boolean
  setIsOpen: (open: boolean) => void
  item?: Item
  isDeleting?: boolean
  confirmDelete: () => void
}

const ConfirmDelete = ({
  isOpen,
  setIsOpen,
  item,
  isDeleting,
  confirmDelete,
}: Props) => {
  return (
    <ConfirmDeleteDialog
      open={isOpen}
      onOpenChange={setIsOpen}
      title={`Delete ${item?.ItemName || "item"}?`}
      description="This action cannot be undone. This will permanently delete this item."
      isDeleting={isDeleting}
      onConfirm={confirmDelete}
    />
  )
}

export default ConfirmDelete
