import { createColumnHelper } from "@tanstack/react-table"
import { MoreHorizontalIcon, PencilIcon, Trash2Icon } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import type { DataTableFeatures } from "@/customers/data-table-features"
import type { Customer } from "@/types/customer"

interface Props {
  onEdit: (customer: Customer) => void
  onDelete: (customer: Customer) => void
}

const columnHelper = createColumnHelper<DataTableFeatures, Customer>()

export const columns = ({ onEdit, onDelete }: Props) =>
  columnHelper.columns([
    columnHelper.accessor("CustomerId", {
      header: "ID",
      cell: ({ row }) => (
        <span className="font-mono text-xs text-muted-foreground">
          #{row.original.CustomerId}
        </span>
      ),
    }),
    columnHelper.accessor("CustomerName", {
      header: "Customer",
      cell: ({ row }) => (
        <div className="font-medium text-foreground">{row.original.CustomerName}</div>
      ),
    }),
    columnHelper.accessor("CompanyName", {
      header: "Company",
      cell: ({ row }) => (
        <span className="text-muted-foreground">{row.original.CompanyName}</span>
      ),
    }),
    columnHelper.accessor("Phone", {
      header: "Phone",
      cell: ({ row }) => <span className="tabular-nums">{row.original.Phone}</span>,
    }),
    columnHelper.accessor("Email", {
      header: "Email",
      cell: ({ row }) => (
        <span className="text-muted-foreground">{row.original.Email}</span>
      ),
    }),
    columnHelper.accessor("Address", {
      header: "Address",
      cell: ({ row }) => (
        <span className="text-muted-foreground">{row.original.Address}</span>
      ),
    }),
    columnHelper.display({
      id: "actions",
      header: () => <span className="sr-only">Actions</span>,
      cell: ({ row }) => (
        <div className="flex justify-end">
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button variant="ghost" size="icon-sm">
                  <span className="sr-only">Open menu</span>
                  <MoreHorizontalIcon className="size-4" />
                </Button>
              }
            />
            <DropdownMenuContent align="end" className="w-40">
              <DropdownMenuGroup>
                <DropdownMenuLabel>Actions</DropdownMenuLabel>
                <DropdownMenuItem onClick={() => onEdit(row.original)}>
                  <PencilIcon className="size-3.5" />
                  Edit
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  variant="destructive"
                  onClick={() => onDelete(row.original)}
                >
                  <Trash2Icon className="size-3.5" />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      ),
    }),
  ])
