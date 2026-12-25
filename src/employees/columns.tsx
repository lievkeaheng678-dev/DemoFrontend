import { createColumnHelper } from "@tanstack/react-table"
import { MoreHorizontalIcon, PencilIcon, Trash2Icon } from "lucide-react"
import { Badge } from "@/components/ui/badge"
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
import type { Employee } from "@/types/employee"

interface Props {
  onEdit: (employee: Employee) => void
  onDelete: (employee: Employee) => void
}

const columnHelper = createColumnHelper<DataTableFeatures, Employee>()

function formatSex(sex: boolean | string) {
  if (sex === true || String(sex).toLowerCase() === "true" || String(sex).toLowerCase() === "male") {
    return "Male"
  }
  if (sex === false || String(sex).toLowerCase() === "false" || String(sex).toLowerCase() === "female") {
    return "Female"
  }
  return String(sex || "—")
}

function formatDate(value: string) {
  if (!value) return "—"
  const datePart = value.split("T")[0]
  return datePart || value
}

export const columns = ({ onEdit, onDelete }: Props) =>
  columnHelper.columns([
    columnHelper.accessor("EmployeeId", {
      header: "ID",
      cell: ({ row }) => (
        <span className="font-mono text-xs text-muted-foreground">
          #{row.original.EmployeeId}
        </span>
      ),
    }),
    columnHelper.accessor("EmployeeName", {
      header: "Employee",
      cell: ({ row }) => (
        <div className="font-medium text-foreground">{row.original.EmployeeName}</div>
      ),
    }),
    columnHelper.accessor("Position", {
      header: "Position",
      cell: ({ row }) => <Badge variant="secondary">{row.original.Position}</Badge>,
    }),
    columnHelper.accessor("Sex", {
      header: "Sex",
      cell: ({ row }) => <span>{formatSex(row.original.Sex)}</span>,
    }),
    columnHelper.accessor("DoB", {
      header: "Date of Birth",
      cell: ({ row }) => (
        <span className="tabular-nums text-muted-foreground">
          {formatDate(row.original.DoB)}
        </span>
      ),
    }),
    columnHelper.accessor("HiredDate", {
      header: "Hired Date",
      cell: ({ row }) => (
        <span className="tabular-nums text-muted-foreground">
          {formatDate(row.original.HiredDate)}
        </span>
      ),
    }),
    columnHelper.accessor("NumberOfChildren", {
      header: "Children",
      cell: ({ row }) => (
        <span className="tabular-nums">{row.original.NumberOfChildren}</span>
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
