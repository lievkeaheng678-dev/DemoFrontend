import { useMemo, useState } from "react"
import { useNavigate } from "react-router-dom"
import {
  ArrowRightIcon,
  BoxesIcon,
  CheckCircle2Icon,
  InfoIcon,
  MinusIcon,
  PlusIcon,
  RefreshCwIcon,
  SearchIcon,
  ShoppingCartIcon,
  Trash2Icon,
  XIcon,
} from "lucide-react"
import { toast } from "sonner"
import { useDebounce } from "use-debounce"
import { cn } from "cn"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Separator } from "@/components/ui/separator"
import { Skeleton } from "@/components/ui/skeleton"
import { Spinner } from "@/components/ui/spinner"
import { CartItemRow } from "@/components/cart/CartItemRow"
import { CheckoutForm } from "@/components/checkout/CheckoutForm"
import { ProductVisual } from "@/components/products/ProductVisual"
import { StockBadge } from "@/components/products/StockBadge"
import { useCart } from "@/hooks/useCart"
import { useItems } from "@/hooks/useItem"
import { useCreateOrder } from "@/hooks/useOrders"
import { getErrorMessage } from "@/services/lib/axios"
import type { OrderCustomerInfo, PaymentMethod } from "@/types/order"
import {
  formatCurrency,
  getItemCategory,
  getItemPrice,
  getItemPrimaryImage,
  getItemStock,
} from "@/utils/format"

type PanelTab = "cart" | "checkout"

export default function PosOrderingPage() {
  const navigate = useNavigate()
  const [searchInput, setSearchInput] = useState("")
  const [selectedCategory, setSelectedCategory] = useState("All")
  const [inStockOnly, setInStockOnly] = useState(false)
  const [panelTab, setPanelTab] = useState<PanelTab>("cart")

  const [debouncedSearch] = useDebounce(searchInput.trim(), 300)
  const itemsQuery = useItems(debouncedSearch, 1, 100)
  const serverItems = itemsQuery.data?.data

  const {
    items: cartItems,
    itemCount,
    subtotal,
    discountType,
    discountValue,
    discountAmount,
    total,
    addItem,
    updateQuantity,
    removeItem,
    clearCart,
    setDiscount,
    getItemQuantity,
  } = useCart()

  const activeTab: PanelTab = cartItems.length === 0 ? "cart" : panelTab

  const { mutate: createOrderMutate, isPending: isSubmitting } = useCreateOrder()

  const categories = useMemo(() => {
    const set = new Set<string>()
    for (const item of serverItems ?? []) {
      const cat = getItemCategory(item)
      if (cat) set.add(cat)
    }
    return ["All", ...Array.from(set).sort()]
  }, [serverItems])

  const displayItems = useMemo(() => {
    return (serverItems ?? []).filter((item) => {
      if (item.isActive === false) return false
      if (inStockOnly && getItemStock(item) <= 0) return false
      if (selectedCategory !== "All" && getItemCategory(item) !== selectedCategory) {
        return false
      }
      return true
    })
  }, [serverItems, selectedCategory, inStockOnly])

  const handleSubmitOrder = ({
    customer,
    paymentMethod,
    notes,
  }: {
    customer: OrderCustomerInfo
    paymentMethod: PaymentMethod
    notes?: string
  }) => {
    if (cartItems.length === 0) {
      toast.error("Add at least one item before confirming the order")
      return
    }

    const orderItems = cartItems.map((entry) => {
      const unitPrice = getItemPrice(entry.item)
      return {
        itemId: entry.item.ItemId,
        itemName: entry.item.ItemName,
        description: entry.item.Description ?? "",
        unitPrice,
        quantity: entry.quantity,
        lineTotal: unitPrice * entry.quantity,
        imageUrl: getItemPrimaryImage(entry.item),
      }
    })

    createOrderMutate(
      {
        customer,
        items: orderItems,
        subtotal,
        discountType,
        discountValue,
        discountAmount,
        total,
        paymentMethod,
        notes,
      },
      {
        onSuccess: (createdOrder) => {
          clearCart()
          setPanelTab("cart")
          toast.success(`Order ${createdOrder.orderNumber} confirmed!`, {
            description: `Total ${formatCurrency(createdOrder.total)} · Viewing receipt details.`,
          })
          navigate(`/orders/${createdOrder.orderId}`)
        },
        onError: (err) => {
          toast.error(getErrorMessage(err, "Unable to place order. Please try again."))
        },
      }
    )
  }

  return (
    <div className="mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8">
      {/* Compact Header */}
      <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">POS &amp; Customer Ordering</h1>
          <p className="text-sm text-muted-foreground">
            Tap products to build an order, apply optional discounts, and confirm checkout.
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          className="self-start rounded-xl sm:self-auto"
          onClick={() => itemsQuery.refetch()}
          disabled={itemsQuery.isFetching}
        >
          <RefreshCwIcon
            className={cn("size-3.5", itemsQuery.isFetching && "animate-spin")}
          />
          Refresh Inventory
        </Button>
      </div>

      {/* Main split POS workspace */}
      <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
        {/* Left: Product Selection Area */}
        <section className="space-y-4 lg:col-span-7 xl:col-span-8">
          {/* Search & Category Filters */}
          <div className="space-y-3 rounded-2xl border bg-card p-3.5">
            <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
              <div className="relative flex-1">
                <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Search products by name..."
                  className="h-9 rounded-xl pr-9 pl-9"
                />
                {searchInput && (
                  <button
                    type="button"
                    onClick={() => setSearchInput("")}
                    aria-label="Clear search"
                    className="absolute top-1/2 right-3 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    <XIcon className="size-4" />
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={() => setInStockOnly((v) => !v)}
                className={cn(
                  "h-9 shrink-0 rounded-xl border px-3.5 text-xs font-medium transition-colors",
                  inStockOnly
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                {inStockOnly ? "In Stock Only ✓" : "In Stock Only"}
              </button>
            </div>

            {categories.length > 1 && (
              <div className="flex gap-2 overflow-x-auto pb-0.5">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={cn(
                      "shrink-0 rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                      selectedCategory === cat
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground"
                    )}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Grid */}
          {itemsQuery.isLoading ? (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, idx) => (
                <div key={idx} className="overflow-hidden rounded-2xl border bg-card">
                  <Skeleton className="aspect-[16/10] w-full rounded-none" />
                  <div className="space-y-2.5 p-3.5">
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-3.5 w-1/2" />
                    <Skeleton className="h-9 w-full rounded-xl" />
                  </div>
                </div>
              ))}
            </div>
          ) : itemsQuery.isError ? (
            <div className="flex flex-col items-center gap-3 rounded-2xl border bg-card px-6 py-14 text-center">
              <p className="text-sm font-medium text-destructive">
                {getErrorMessage(itemsQuery.error, "Could not load products.")}
              </p>
              <Button variant="outline" size="sm" onClick={() => itemsQuery.refetch()}>
                Try again
              </Button>
            </div>
          ) : displayItems.length === 0 ? (
            <div className="flex flex-col items-center gap-2 rounded-2xl border border-dashed bg-muted/20 px-6 py-16 text-center">
              <BoxesIcon className="size-9 text-muted-foreground" />
              <p className="text-sm font-medium">No matching products</p>
              <p className="text-xs text-muted-foreground">
                Try another search term or disable active filters.
              </p>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {displayItems.map((item) => {
                const stock = getItemStock(item)
                const price = getItemPrice(item)
                const category = getItemCategory(item)
                const qtyInCart = getItemQuantity(item.ItemId)
                const isOutOfStock = stock <= 0

                return (
                  <div
                    key={String(item.ItemId)}
                    className={cn(
                      "group flex flex-col overflow-hidden rounded-2xl border bg-card transition-all",
                      qtyInCart > 0
                        ? "border-primary/50 ring-1 ring-primary/20"
                        : "hover:border-primary/35 hover:shadow-md"
                    )}
                  >
                    <div className="relative aspect-[16/10] overflow-hidden border-b">
                      <ProductVisual item={item} className="h-full w-full" />
                      {qtyInCart > 0 && (
                        <Badge className="absolute top-2.5 right-2.5 bg-primary text-primary-foreground shadow-sm">
                          {qtyInCart} in order
                        </Badge>
                      )}
                      {category && (
                        <Badge
                          variant="secondary"
                          className="absolute top-2.5 left-2.5 bg-background/85 backdrop-blur-xs"
                        >
                          {category}
                        </Badge>
                      )}
                    </div>

                    <div className="flex flex-1 flex-col gap-2.5 p-3.5">
                      <div>
                        <h3 className="truncate text-sm font-semibold text-foreground">
                          {item.ItemName}
                        </h3>
                        <p className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">
                          {item.Description || `Item #${String(item.ItemId)}`}
                        </p>
                      </div>

                      <div className="flex items-center justify-between gap-2">
                        <span className="text-base font-bold tabular-nums text-foreground">
                          {formatCurrency(price)}
                        </span>
                        <StockBadge quantity={stock} />
                      </div>

                      <div className="mt-auto pt-1">
                        {qtyInCart > 0 ? (
                          <div className="flex items-center justify-between gap-2 rounded-xl border bg-muted/40 p-1">
                            <Button
                              variant="ghost"
                              size="icon-sm"
                              className="rounded-lg bg-background shadow-xs"
                              onClick={() => updateQuantity(item.ItemId, qtyInCart - 1)}
                              aria-label="Decrease quantity"
                            >
                              <MinusIcon className="size-3.5" />
                            </Button>
                            <span className="text-sm font-semibold tabular-nums">
                              {qtyInCart}
                            </span>
                            <Button
                              variant="ghost"
                              size="icon-sm"
                              className="rounded-lg bg-background shadow-xs"
                              disabled={qtyInCart >= stock}
                              onClick={() => updateQuantity(item.ItemId, qtyInCart + 1)}
                              aria-label="Increase quantity"
                            >
                              <PlusIcon className="size-3.5" />
                            </Button>
                          </div>
                        ) : (
                          <Button
                            size="sm"
                            className="h-9 w-full rounded-xl font-medium"
                            disabled={isOutOfStock}
                            onClick={() => addItem(item, 1, { silent: true })}
                          >
                            <PlusIcon className="size-4" />
                            {isOutOfStock ? "Out of Stock" : "Add to Order"}
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </section>

        {/* Right: Sticky Order Summary & Checkout Panel */}
        <aside className="lg:sticky lg:top-20 lg:col-span-5 xl:col-span-4">
          <div className="flex flex-col overflow-hidden rounded-2xl border bg-card shadow-sm lg:max-h-[calc(100vh-5.5rem)]">
            {/* Panel header + segmented tab switch */}
            <div className="shrink-0 border-b p-4">
              <div className="mb-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <ShoppingCartIcon className="size-4 text-primary" />
                  <h2 className="text-base font-semibold">Current Order</h2>
                  <Badge variant="secondary" className="tabular-nums">
                    {itemCount}
                  </Badge>
                </div>
                {cartItems.length > 0 && (
                  <Button
                    variant="ghost"
                    size="xs"
                    className="text-muted-foreground hover:text-destructive"
                    onClick={() => {
                      clearCart()
                      setPanelTab("cart")
                    }}
                  >
                    <Trash2Icon className="size-3.5" />
                    Clear
                  </Button>
                )}
              </div>

              <div className="grid grid-cols-2 gap-1 rounded-xl bg-muted p-1">
                <button
                  type="button"
                  onClick={() => setPanelTab("cart")}
                  className={cn(
                    "rounded-lg px-3 py-1.5 text-xs font-semibold transition-all",
                    activeTab === "cart"
                      ? "bg-background text-foreground shadow-xs"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  Order Items ({itemCount})
                </button>
                <button
                  type="button"
                  onClick={() => setPanelTab("checkout")}
                  disabled={cartItems.length === 0}
                  className={cn(
                    "rounded-lg px-3 py-1.5 text-xs font-semibold transition-all disabled:cursor-not-allowed disabled:opacity-50",
                    activeTab === "checkout"
                      ? "bg-background text-foreground shadow-xs"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  Checkout
                </button>
              </div>
            </div>

            {activeTab === "cart" ? (
              <>
                {cartItems.length === 0 ? (
                  <div className="flex flex-col items-center justify-center gap-3 px-6 py-16 text-center">
                    <div className="flex size-14 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
                      <ShoppingCartIcon className="size-6" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold">Order is empty</p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        Select products from the grid to begin creating a customer order.
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-3">
                    <div className="space-y-2.5">
                      {cartItems.map((entry) => (
                        <CartItemRow
                          key={String(entry.item.ItemId)}
                          entry={entry}
                          onUpdateQuantity={updateQuantity}
                          onRemove={removeItem}
                          compact
                        />
                      ))}
                    </div>
                  </div>
                )}

                {/* Totals & Discount */}
                <div className="shrink-0 space-y-3 border-t bg-muted/20 p-4">
                  {/* Discount controls */}
                  <div className="flex items-center gap-2">
                    <div className="inline-flex shrink-0 rounded-lg border bg-background p-0.5 text-xs">
                      <button
                        type="button"
                        onClick={() => setDiscount("percent", discountValue)}
                        className={cn(
                          "rounded-md px-2 py-1 font-semibold transition-colors",
                          discountType === "percent"
                            ? "bg-primary text-primary-foreground"
                            : "text-muted-foreground hover:text-foreground"
                        )}
                      >
                        %
                      </button>
                      <button
                        type="button"
                        onClick={() => setDiscount("fixed", discountValue)}
                        className={cn(
                          "rounded-md px-2 py-1 font-semibold transition-colors",
                          discountType === "fixed"
                            ? "bg-primary text-primary-foreground"
                            : "text-muted-foreground hover:text-foreground"
                        )}
                      >
                        $
                      </button>
                    </div>
                    <Input
                      type="number"
                      min={0}
                      max={discountType === "percent" ? 100 : undefined}
                      step="0.01"
                      value={discountValue === 0 ? "" : String(discountValue)}
                      onChange={(e) => {
                        const val = Number(e.target.value)
                        setDiscount(discountType, Number.isFinite(val) ? val : 0)
                      }}
                      placeholder={
                        discountType === "percent" ? "Discount %" : "Discount amount ($)"
                      }
                      className="h-8 flex-1 rounded-lg bg-background text-xs tabular-nums"
                    />
                  </div>

                  <div className="space-y-1.5 text-sm">
                    <div className="flex justify-between text-muted-foreground">
                      <span>Subtotal</span>
                      <span className="tabular-nums text-foreground">
                        {formatCurrency(subtotal)}
                      </span>
                    </div>
                    {discountAmount > 0 && (
                      <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
                        <span>
                          Discount{" "}
                          {discountType === "percent" ? `(${discountValue}%)` : ""}
                        </span>
                        <span className="tabular-nums">
                          -{formatCurrency(discountAmount)}
                        </span>
                      </div>
                    )}
                    <Separator />
                    <div className="flex items-center justify-between text-base font-bold">
                      <span>Total</span>
                      <span className="tabular-nums">{formatCurrency(total)}</span>
                    </div>
                  </div>

                  <Button
                    size="lg"
                    className="h-10 w-full rounded-xl font-semibold"
                    disabled={cartItems.length === 0}
                    onClick={() => setPanelTab("checkout")}
                  >
                    Continue to Checkout
                    <ArrowRightIcon className="size-4" />
                  </Button>
                </div>
              </>
            ) : (
              <>
                <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-4">
                  <div className="space-y-4">
                    <div className="rounded-xl border bg-muted/30 p-3 text-xs">
                      <div className="flex items-center justify-between font-medium">
                        <span>{itemCount} {itemCount === 1 ? "item" : "items"}</span>
                        <span className="text-sm font-bold tabular-nums text-foreground">
                          {formatCurrency(total)}
                        </span>
                      </div>
                      {discountAmount > 0 && (
                        <p className="mt-1 text-emerald-600 dark:text-emerald-400">
                          Includes -{formatCurrency(discountAmount)} discount
                        </p>
                      )}
                    </div>

                    <CheckoutForm
                      total={total}
                      itemCount={itemCount}
                      isSubmitting={isSubmitting}
                      hideSubmitButton
                      onSubmitOrder={handleSubmitOrder}
                    />

                    <div className="flex items-start gap-2 rounded-xl border border-amber-500/25 bg-amber-500/8 p-2.5 text-[11px] leading-relaxed text-amber-800 dark:text-amber-300">
                      <InfoIcon className="mt-0.5 size-3.5 shrink-0" />
                      <span>
                        Orders save locally in this browser until your backend sales endpoint
                        is wired into <code className="font-mono">src/services/order.service.ts</code>.
                      </span>
                    </div>
                  </div>
                </div>

                {/* Sticky Confirm Order footer */}
                <div className="shrink-0 border-t bg-card p-4">
                  <Button
                    type="submit"
                    form="pos-checkout-form"
                    size="lg"
                    className="h-11 w-full rounded-xl text-sm font-semibold shadow-sm"
                    disabled={itemCount === 0 || isSubmitting}
                  >
                    {isSubmitting ? (
                      <>
                        <Spinner className="mr-2 size-4" />
                        Processing Order…
                      </>
                    ) : (
                      <>
                        <CheckCircle2Icon className="size-4" />
                        Confirm Order · {formatCurrency(total)}
                      </>
                    )}
                  </Button>
                </div>
              </>
            )}
          </div>
        </aside>
      </div>
    </div>
  )
}
