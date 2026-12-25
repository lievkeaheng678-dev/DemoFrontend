import { ConfirmDeleteDialog } from "@/components/shared/ConfirmDeleteDialog"
import type { Customer } from "@/types/customer"

interface Props {
  isOpen: boolean
  setIsOpen: (open: boolean) => void
  customer?: Customer
  isDeleting?: boolean
  confirmDelete: () => void
}

const ConfirmDelete = ({
  isOpen,
  setIsOpen,
  customer,
  isDeleting,
  confirmDelete,
}: Props) => {
  return (
    <ConfirmDeleteDialog
      open={isOpen}
      onOpenChange={setIsOpen}
      title={`Delete ${customer?.CustomerName || "customer"}?`}
      description="This action cannot be undone. This will permanently delete this customer record."
      isDeleting={isDeleting}
      onConfirm={confirmDelete}
    />
  )
}

export default ConfirmDelete
