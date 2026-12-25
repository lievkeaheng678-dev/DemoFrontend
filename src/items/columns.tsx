import { createColumnHelper } from "@tanstack/react-table"
import { MoreHorizontalIcon, PencilIcon, Trash2Icon } from "lucide-react"
import { ProductVisual } from "@/components/products/ProductVisual"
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
import type { Item } from "@/types/item"

interface Props {
  onEdit: (item: Item) => void
  onDelete: (item: Item) => void
}

const money = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
})

const LOW_STOCK_THRESHOLD = 20

const columnHelper = createColumnHelper<DataTableFeatures, Item>()

export const columns = ({ onEdit, onDelete }: Props) =>
  columnHelper.columns([
    columnHelper.accessor("ItemId", {
      header: "ID",
      cell: ({ row }) => (
        <span className="font-mono text-xs text-muted-foreground">
          #{row.original.ItemId}
        </span>
      ),
    }),
    columnHelper.accessor("ItemName", {
      header: "Item",
      cell: ({ row }) => (
        <div className="flex items-center gap-3">
          <ProductVisual
            item={row.original}
            size="sm"
            showStockOverlay={false}
            className="size-10 shrink-0 rounded-lg border border-border/60"
          />
          <div className="font-medium text-foreground">{row.original.ItemName}</div>
        </div>
      ),
    }),
    columnHelper.accessor("Description", {
      header: "Description",
      cell: ({ row }) => (
        <span className="text-muted-foreground">
          {row.original.Description || "—"}
        </span>
      ),
    }),
    columnHelper.accessor("Quantity", {
      header: "Quantity",
      cell: ({ row }) => {
        const qty = Number(row.original.Quantity)
        return (
          <div className="flex items-center gap-2">
            <span className="font-medium tabular-nums">{row.original.Quantity}</span>
            {qty === 0 ? (
              <Badge variant="destructive">Out of stock</Badge>
            ) : qty <= LOW_STOCK_THRESHOLD ? (
              <Badge variant="secondary">Low stock</Badge>
            ) : null}
          </div>
        )
      },
    }),
    columnHelper.accessor("SalePrice", {
      header: "Sale Price",
      cell: ({ row }) => (
        <span className="font-medium tabular-nums">
          {money.format(Number(row.original.SalePrice || 0))}
        </span>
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
