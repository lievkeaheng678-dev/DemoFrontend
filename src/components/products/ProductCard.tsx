import { Link } from "react-router-dom"
import { EyeIcon, ShoppingBagIcon, CheckIcon } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ProductVisual } from "@/components/products/ProductVisual"
import { StockBadge } from "@/components/products/StockBadge"
import { useCart } from "@/hooks/useCart"
import type { Item } from "@/types/item"
import {
  formatCurrency,
  getItemCategory,
  getItemPrice,
  getItemStock,
} from "@/utils/format"

interface ProductCardProps {
  item: Item
  badgeLabel?: string
}

export function ProductCard({ item, badgeLabel }: ProductCardProps) {
  const { addItem, getItemQuantity } = useCart()
  const stock = getItemStock(item)
  const price = getItemPrice(item)
  const category = getItemCategory(item)
  const inCartQty = getItemQuantity(item.ItemId)
  const isOutOfStock = stock <= 0

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border bg-card transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/35 hover:shadow-lg hover:shadow-primary/5">
      <Link
        to={`/products/${item.ItemId}`}
        className="relative block aspect-[4/3] w-full overflow-hidden border-b"
      >
        <ProductVisual item={item} className="h-full w-full" />
        {(badgeLabel || category) && (
          <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
            {badgeLabel && (
              <Badge className="bg-primary text-primary-foreground shadow-xs">
                {badgeLabel}
              </Badge>
            )}
            {category && (
              <Badge
                variant="secondary"
                className="bg-background/85 text-foreground backdrop-blur-xs"
              >
                {category}
              </Badge>
            )}
          </div>
        )}
      </Link>

      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <Link
              to={`/products/${item.ItemId}`}
              className="line-clamp-1 text-base font-semibold tracking-tight text-foreground transition-colors hover:text-primary"
            >
              {item.ItemName}
            </Link>
            <p className="mt-1 line-clamp-2 min-h-[2.5rem] text-xs leading-relaxed text-muted-foreground">
              {item.Description || "Quality inventory item available for immediate order."}
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between gap-2">
          <span className="text-lg font-bold tracking-tight tabular-nums text-foreground">
            {formatCurrency(price)}
          </span>
          <StockBadge quantity={stock} />
        </div>

        <div className="mt-auto grid grid-cols-[1fr_auto] gap-2 pt-1">
          <Button
            size="sm"
            className="h-9 rounded-xl font-medium"
            disabled={isOutOfStock || inCartQty >= stock}
            onClick={() => addItem(item, 1)}
          >
            {inCartQty > 0 ? (
              <>
                <CheckIcon className="size-3.5" />
                In Cart ({inCartQty})
              </>
            ) : (
              <>
                <ShoppingBagIcon className="size-3.5" />
                Add to Cart
              </>
            )}
          </Button>
          <Button
            variant="outline"
            size="icon"
            className="size-9 rounded-xl"
            aria-label={`View ${item.ItemName}`}
            render={<Link to={`/products/${item.ItemId}`} />}
          >
            <EyeIcon className="size-4" />
          </Button>
        </div>
      </div>
    </article>
  )
}
