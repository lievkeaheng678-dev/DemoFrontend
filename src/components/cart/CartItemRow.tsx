import { MinusIcon, PlusIcon, Trash2Icon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ProductVisual } from "@/components/products/ProductVisual"
import type { CartItem } from "@/types/cart"
import { formatCurrency, getItemPrice, getItemStock } from "@/utils/format"

interface CartItemRowProps {
  entry: CartItem
  onUpdateQuantity: (itemId: number | string, quantity: number) => void
  onRemove: (itemId: number | string) => void
  compact?: boolean
}

export function CartItemRow({
  entry,
  onUpdateQuantity,
  onRemove,
  compact = false,
}: CartItemRowProps) {
  const { item, quantity } = entry
  const unitPrice = getItemPrice(item)
  const stock = getItemStock(item)
  const lineTotal = unitPrice * quantity

  return (
    <div className="flex gap-3 rounded-xl border bg-card p-3 transition-colors hover:border-border/90">
      <div
        className={
          compact
            ? "size-14 shrink-0 overflow-hidden rounded-lg border"
            : "size-16 shrink-0 overflow-hidden rounded-xl border"
        }
      >
        <ProductVisual
          item={item}
          size="sm"
          showStockOverlay={false}
          className="h-full w-full"
        />
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h4 className="truncate text-sm font-medium leading-tight text-foreground">
              {item.ItemName}
            </h4>
            <p className="mt-0.5 text-xs text-muted-foreground tabular-nums">
              {formatCurrency(unitPrice)} each
              {stock > 0 ? ` · ${stock} left` : ""}
            </p>
          </div>
          <Button
            variant="ghost"
            size="icon-xs"
            className="shrink-0 text-muted-foreground hover:text-destructive"
            onClick={() => onRemove(item.ItemId)}
            aria-label={`Remove ${item.ItemName}`}
          >
            <Trash2Icon className="size-3.5" />
          </Button>
        </div>

        <div className="flex items-center justify-between gap-2">
          <div className="inline-flex items-center rounded-lg border bg-muted/40 p-0.5">
            <Button
              variant="ghost"
              size="icon-xs"
              className="size-6 rounded-md"
              onClick={() => onUpdateQuantity(item.ItemId, quantity - 1)}
              aria-label="Decrease quantity"
            >
              <MinusIcon className="size-3" />
            </Button>
            <span className="min-w-7 text-center text-xs font-semibold tabular-nums">
              {quantity}
            </span>
            <Button
              variant="ghost"
              size="icon-xs"
              className="size-6 rounded-md"
              disabled={stock > 0 && quantity >= stock}
              onClick={() => onUpdateQuantity(item.ItemId, quantity + 1)}
              aria-label="Increase quantity"
            >
              <PlusIcon className="size-3" />
            </Button>
          </div>

          <span className="text-sm font-semibold tabular-nums text-foreground">
            {formatCurrency(lineTotal)}
          </span>
        </div>
      </div>
    </div>
  )
}
