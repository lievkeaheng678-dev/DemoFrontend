import { createColumnHelper } from "@tanstack/react-table"
import { MoreHorizontalIcon, Trash2Icon } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import type { DataTableFeatures } from "@/customers/data-table-features"
import type { User } from "@/types/user"

interface Props {
  onDelete: (user: User) => void
}

const columnHelper = createColumnHelper<DataTableFeatures, User>()

export const columns = ({ onDelete }: Props) =>
  columnHelper.columns([
    columnHelper.accessor("UserId", {
      header: "ID",
      cell: ({ row }) => (
        <span className="font-mono text-xs text-muted-foreground">
          #{row.original.UserId}
        </span>
      ),
    }),
    columnHelper.accessor("firstName", {
      header: "First Name",
      cell: ({ row }) => <span className="font-medium">{row.original.firstName}</span>,
    }),
    columnHelper.accessor("lastName", {
      header: "Last Name",
      cell: ({ row }) => <span className="font-medium">{row.original.lastName}</span>,
    }),
    columnHelper.accessor("email", {
      header: "Email",
      cell: ({ row }) => (
        <span className="text-muted-foreground">{row.original.email}</span>
      ),
    }),
    columnHelper.accessor("gender", {
      header: "Gender",
      cell: ({ row }) => (
        <Badge variant="outline" className="capitalize">
          {row.original.gender || "—"}
        </Badge>
      ),
    }),
    columnHelper.accessor("isActive", {
      header: "Status",
      cell: ({ row }) => (
        <Badge variant={row.original.isActive ? "secondary" : "outline"}>
          {row.original.isActive ? "Active" : "Inactive"}
        </Badge>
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
