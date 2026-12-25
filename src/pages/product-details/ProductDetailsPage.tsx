import { useEffect, useMemo, useState } from "react"
import { Link, useNavigate, useParams } from "react-router-dom"
import {
  ArrowLeftIcon,
  CheckCircle2Icon,
  MinusIcon,
  PackageIcon,
  PlusIcon,
  ShieldCheckIcon,
  ShoppingBagIcon,
  TruckIcon,
  ZapIcon,
} from "lucide-react"
import { cn } from "cn"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { Skeleton } from "@/components/ui/skeleton"
import { ProductCard } from "@/components/products/ProductCard"
import { ProductVisual } from "@/components/products/ProductVisual"
import { StockBadge } from "@/components/products/StockBadge"
import { useCart } from "@/hooks/useCart"
import { useItems } from "@/hooks/useItem"
import { getErrorMessage } from "@/services/lib/axios"
import {
  formatCurrency,
  getItemCategory,
  getItemImages,
  getItemPrice,
  getItemStock,
} from "@/utils/format"

export default function ProductDetailsPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { addItem, getItemQuantity } = useCart()

  // Queries verified public GET /api/v1/items endpoint (no unverified /items/:id call)
  const itemsQuery = useItems("", 1, 100)
  const items = itemsQuery.data?.data ?? []

  const product = useMemo(
    () => items.find((entry) => String(entry.ItemId) === String(id)),
    [items, id]
  )

  const [quantity, setQuantity] = useState(1)
  const [selectedImageIdx, setSelectedImageIdx] = useState(0)

  useEffect(() => {
    setQuantity(1)
    setSelectedImageIdx(0)
  }, [id])

  const relatedItems = useMemo(() => {
    if (!product) return []
    const category = getItemCategory(product)
    const others = items.filter(
      (entry) =>
        String(entry.ItemId) !== String(product.ItemId) && entry.isActive !== false
    )
    if (category) {
      const sameCategory = others.filter((entry) => getItemCategory(entry) === category)
      if (sameCategory.length > 0) return sameCategory.slice(0, 4)
    }
    return others.slice(0, 4)
  }, [items, product])

  if (itemsQuery.isLoading) {
    return (
      <div className="mx-auto w-full max-w-[1360px] px-4 py-10 sm:px-6 lg:px-8">
        <Skeleton className="mb-6 h-5 w-36" />
        <div className="grid gap-10 lg:grid-cols-12">
          <Skeleton className="aspect-square rounded-3xl lg:col-span-6" />
          <div className="space-y-5 lg:col-span-6">
            <Skeleton className="h-8 w-2/3" />
            <Skeleton className="h-6 w-28" />
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-12 w-full rounded-xl" />
          </div>
        </div>
      </div>
    )
  }

  if (itemsQuery.isError) {
    return (
      <div className="mx-auto flex w-full max-w-[1360px] flex-col items-center gap-4 px-4 py-20 text-center sm:px-6">
        <p className="text-sm font-medium text-destructive">
          {getErrorMessage(itemsQuery.error, "Unable to load product details.")}
        </p>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => itemsQuery.refetch()}>
            Try again
          </Button>
          <Button render={<Link to="/shop" />}>Back to Shop</Button>
        </div>
      </div>
    )
  }

  if (!product) {
    return (
      <div className="mx-auto flex w-full max-w-[1360px] flex-col items-center gap-4 px-4 py-20 text-center sm:px-6">
        <div className="flex size-16 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
          <PackageIcon className="size-8" />
        </div>
        <h1 className="text-2xl font-bold tracking-tight">Product not found</h1>
        <p className="max-w-sm text-sm text-muted-foreground">
          This item may have been removed or is not available in the current catalog.
        </p>
        <Button render={<Link to="/shop" />}>
          <ArrowLeftIcon className="size-4" />
          Browse All Products
        </Button>
      </div>
    )
  }

  const price = getItemPrice(product)
  const stock = getItemStock(product)
  const category = getItemCategory(product)
  const images = getItemImages(product)
  const inCartQty = getItemQuantity(product.ItemId)
  const maxAddable = Math.max(0, stock - inCartQty)
  const isOutOfStock = stock <= 0

  const handleAddToCart = () => {
    addItem(product, quantity, { openDrawer: true })
  }

  const handleBuyNow = () => {
    if (maxAddable > 0) {
      addItem(product, Math.min(quantity, maxAddable), { silent: true })
    }
    navigate("/pos")
  }

  return (
    <div className="mx-auto w-full max-w-[1360px] px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      {/* Breadcrumb back link */}
      <div className="mb-6 flex items-center gap-2 text-sm text-muted-foreground">
        <Link
          to="/shop"
          className="inline-flex items-center gap-1.5 font-medium transition-colors hover:text-foreground"
        >
          <ArrowLeftIcon className="size-4" />
          Back to Shop
        </Link>
        <span>/</span>
        {category && (
          <>
            <span>{category}</span>
            <span>/</span>
          </>
        )}
        <span className="truncate text-foreground">{product.ItemName}</span>
      </div>

      {/* Main split */}
      <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
        {/* Gallery */}
        <div className="space-y-4 lg:col-span-6">
          <div className="group aspect-square overflow-hidden rounded-3xl border bg-card">
            {images.length > 0 ? (
              <img
                src={images[selectedImageIdx] ?? images[0]}
                alt={product.ItemName}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            ) : (
              <ProductVisual item={product} size="lg" className="h-full w-full" />
            )}
          </div>

          {images.length > 1 && (
            <div className="flex gap-3 overflow-x-auto pb-1">
              {images.map((url, idx) => (
                <button
                  key={url}
                  type="button"
                  onClick={() => setSelectedImageIdx(idx)}
                  className={cn(
                    "size-20 shrink-0 overflow-hidden rounded-xl border-2 transition-all",
                    selectedImageIdx === idx
                      ? "border-primary ring-2 ring-primary/20"
                      : "border-transparent opacity-70 hover:opacity-100"
                  )}
                >
                  <img
                    src={url}
                    alt={`${product.ItemName} view ${idx + 1}`}
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info & Actions */}
        <div className="flex flex-col lg:col-span-6">
          <div className="flex flex-wrap items-center gap-2">
            {category && (
              <Badge variant="outline" className="px-2.5 py-0.5 text-xs">
                {category}
              </Badge>
            )}
            <StockBadge quantity={stock} />
            <span className="font-mono text-xs text-muted-foreground">
              ID #{String(product.ItemId)}
            </span>
          </div>

          <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
            {product.ItemName}
          </h1>

          <div className="mt-4 flex items-baseline gap-3">
            <span className="text-3xl font-bold tracking-tight tabular-nums text-foreground">
              {formatCurrency(price)}
            </span>
            <span className="text-sm text-muted-foreground">USD / unit</span>
          </div>

          <Separator className="my-6" />

          <div className="space-y-2">
            <h2 className="text-sm font-semibold text-foreground">Description</h2>
            <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
              {product.Description ||
                "Quality product available from live warehouse inventory for direct customer ordering or point-of-sale checkout."}
            </p>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-3 rounded-2xl border bg-muted/30 p-4 text-sm">
            <div>
              <p className="text-xs text-muted-foreground">Available Stock</p>
              <p className="mt-0.5 font-semibold tabular-nums text-foreground">
                {stock} {stock === 1 ? "unit" : "units"}
              </p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Category</p>
              <p className="mt-0.5 font-semibold text-foreground">
                {category || "General Inventory"}
              </p>
            </div>
            {inCartQty > 0 && (
              <div className="col-span-2 border-t pt-2.5 text-xs text-primary">
                You currently have <strong>{inCartQty}</strong> in your cart.
              </div>
            )}
          </div>

          {/* Quantity & CTA */}
          <div className="mt-8 space-y-4">
            <div className="flex items-center gap-4">
              <span className="text-sm font-medium text-foreground">Quantity</span>
              <div className="inline-flex items-center rounded-xl border bg-card p-1">
                <Button
                  variant="ghost"
                  size="icon-sm"
                  className="rounded-lg"
                  disabled={quantity <= 1 || isOutOfStock}
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                >
                  <MinusIcon className="size-4" />
                </Button>
                <span className="min-w-10 text-center text-sm font-semibold tabular-nums">
                  {isOutOfStock ? 0 : quantity}
                </span>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  className="rounded-lg"
                  disabled={isOutOfStock || quantity >= Math.max(1, maxAddable)}
                  onClick={() =>
                    setQuantity((q) => Math.min(Math.max(1, maxAddable), q + 1))
                  }
                  aria-label="Increase quantity"
                >
                  <PlusIcon className="size-4" />
                </Button>
              </div>
              {!isOutOfStock && (
                <span className="text-xs text-muted-foreground tabular-nums">
                  Subtotal: <strong className="text-foreground">{formatCurrency(price * quantity)}</strong>
                </span>
              )}
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <Button
                size="lg"
                className="h-12 rounded-xl text-sm font-semibold"
                disabled={isOutOfStock || maxAddable <= 0}
                onClick={handleAddToCart}
              >
                <ShoppingBagIcon className="size-4" />
                {isOutOfStock
                  ? "Out of Stock"
                  : maxAddable <= 0
                    ? "Max Stock in Cart"
                    : "Add to Cart"}
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="h-12 rounded-xl text-sm font-semibold"
                disabled={isOutOfStock}
                onClick={handleBuyNow}
              >
                <ZapIcon className="size-4" />
                Buy Now
              </Button>
            </div>
          </div>

          <div className="mt-8 grid gap-3 border-t pt-6 text-xs text-muted-foreground sm:grid-cols-3">
            <div className="flex items-center gap-2">
              <CheckCircle2Icon className="size-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
              <span>Real-time stock check</span>
            </div>
            <div className="flex items-center gap-2">
              <TruckIcon className="size-4 shrink-0 text-primary" />
              <span>Pickup or delivery</span>
            </div>
            <div className="flex items-center gap-2">
              <ShieldCheckIcon className="size-4 shrink-0 text-primary" />
              <span>Instant order receipt</span>
            </div>
          </div>
        </div>
      </div>

      {/* Related Products */}
      {relatedItems.length > 0 && (
        <section className="mt-16 border-t pt-12">
          <div className="mb-8 flex items-end justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-primary">
                More to Explore
              </p>
              <h2 className="mt-1 text-2xl font-bold tracking-tight">Related Products</h2>
            </div>
            <Button variant="ghost" size="sm" render={<Link to="/shop" />}>
              View all
            </Button>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {relatedItems.map((item) => (
              <ProductCard key={String(item.ItemId)} item={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
