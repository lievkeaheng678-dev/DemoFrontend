import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { CheckIcon, EyeIcon, ShoppingBagIcon } from "lucide-react"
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
  getStorefrontDescription,
} from "@/utils/format"

interface ProductCardProps {
  item: Item
  badgeLabel?: string
}

export function ProductCard({ item, badgeLabel }: ProductCardProps) {
  const { addItem, getItemQuantity } = useCart()
  const [justAdded, setJustAdded] = useState(false)
  const stock = getItemStock(item)
  const price = getItemPrice(item)
  const category = getItemCategory(item)
  const inCartQty = getItemQuantity(item.ItemId)
  const isOutOfStock = stock <= 0

  useEffect(() => {
    if (!justAdded) return
    const timer = window.setTimeout(() => setJustAdded(false), 1500)
    return () => window.clearTimeout(timer)
  }, [justAdded])

  const handleAdd = () => {
    addItem(item, 1)
    setJustAdded(true)
  }

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-xl border border-foreground/15 bg-card transition-all duration-200 hover:-translate-y-0.5 hover:border-foreground hover:shadow-[4px_4px_0px_0px_var(--foreground)]">
      <Link
        to={`/products/${item.ItemId}`}
        className="relative block aspect-[4/3] w-full overflow-hidden border-b border-foreground/12"
      >
        <ProductVisual item={item} className="h-full w-full" />
        {(badgeLabel || category) && (
          <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
            {badgeLabel && (
              <Badge className="rounded-md bg-foreground text-[10px] font-bold tracking-wider text-background uppercase shadow-xs">
                {badgeLabel}
              </Badge>
            )}
            {category && (
              <Badge
                variant="secondary"
                className="rounded-md border border-foreground/15 bg-card/90 text-[10px] font-semibold text-foreground backdrop-blur-xs"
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
              className="line-clamp-1 text-base font-bold tracking-tight text-foreground transition-colors hover:text-primary"
            >
              {item.ItemName}
            </Link>
            <p className="mt-1 line-clamp-2 min-h-[2.5rem] text-xs leading-relaxed text-muted-foreground">
              {getStorefrontDescription(item)}
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 border-t border-foreground/10 pt-2.5">
          <span className="text-lg font-bold tracking-tight tabular-nums text-foreground">
            {formatCurrency(price)}
          </span>
          <StockBadge quantity={stock} />
        </div>

        <div className="mt-auto grid grid-cols-[1fr_auto] gap-2 pt-1">
          <Button
            size="sm"
            className="h-9 rounded-lg font-semibold"
            disabled={isOutOfStock || inCartQty >= stock}
            onClick={handleAdd}
          >
            {isOutOfStock ? (
              "Out of Stock"
            ) : justAdded ? (
              <>
                <CheckIcon className="size-3.5" />
                Added ✓
              </>
            ) : inCartQty > 0 ? (
              <>
                <CheckIcon className="size-3.5" />
                In Bag ({inCartQty})
              </>
            ) : (
              <>
                <ShoppingBagIcon className="size-3.5" />
                Add to Bag
              </>
            )}
          </Button>
          <Button
            variant="outline"
            size="icon"
            className="size-9 rounded-lg"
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
