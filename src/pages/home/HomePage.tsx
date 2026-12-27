import { useEffect, useMemo, useState } from "react"
import { Link } from "react-router-dom"
import {
  ArrowRightIcon,
  ArrowUpRightIcon,
  BoxesIcon,
  CheckIcon,
  LayoutGridIcon,
  MapPinIcon,
  MinusIcon,
  PlusIcon,
  RefreshCwIcon,
  ShoppingBagIcon,
  TagIcon,
} from "lucide-react"
import { cn } from "cn"
import { Button } from "@/components/ui/button"
import { ProductCard } from "@/components/products/ProductCard"
import { ProductCardSkeleton } from "@/components/products/ProductCardSkeleton"
import { ProductVisual } from "@/components/products/ProductVisual"
import { StockBadge } from "@/components/products/StockBadge"
import { useCart } from "@/hooks/useCart"
import { useItems } from "@/hooks/useItem"
import { getErrorMessage } from "@/services/lib/axios"
import {
  formatCurrency,
  getItemCategory,
  getItemPrice,
  getItemStock,
  getStorefrontDescription,
  LOW_STOCK_THRESHOLD,
} from "@/utils/format"

const USE_CASE_WORKFLOWS = [
  {
    step: "01",
    label: "Walk-In & Reserve",
    title: "Check shelf stock before you visit",
    description:
      "Every unit count comes straight from our counter database. Reserve items in your bag and pick up in Svay DangKum.",
  },
  {
    step: "02",
    label: "Team & Bulk Counter",
    title: "Stack items & apply order discounts",
    description:
      "Need multiple SKUs for a studio or event? Open the POS terminal to attach a customer record and apply fixed or % discounts.",
  },
  {
    step: "03",
    label: "Live Receipting",
    title: "Instant order tracking & history",
    description:
      "Completed orders log immediately with itemized totals, timestamps, and status history in your account.",
  },
]

export default function HomePage() {
  const itemsQuery = useItems("", 1, 24)
  const { addItem, getItemQuantity } = useCart()
  const [spotlightIndex, setSpotlightIndex] = useState(0)
  const [spotlightQty, setSpotlightQty] = useState(1)
  const [justAdded, setJustAdded] = useState(false)

  useEffect(() => {
    setSpotlightQty(1)
    setJustAdded(false)
  }, [spotlightIndex])

  useEffect(() => {
    if (!justAdded) return
    const timer = window.setTimeout(() => setJustAdded(false), 1500)
    return () => window.clearTimeout(timer)
  }, [justAdded])

  const serverItems = itemsQuery.data?.data
  const totalCount = itemsQuery.data?.pagination?.total ?? (serverItems?.length ?? 0)

  const activeItems = useMemo(
    () => (serverItems ?? []).filter((item) => item.isActive !== false),
    [serverItems]
  )

  const inStockCount = useMemo(
    () => activeItems.filter((item) => getItemStock(item) > 0).length,
    [activeItems]
  )

  const heroSpotlight = useMemo(() => {
    const inStock = activeItems.filter((item) => getItemStock(item) > 0)
    return (inStock.length > 0 ? inStock : activeItems).slice(0, 3)
  }, [activeItems])

  const selectedSpotlight = heroSpotlight[spotlightIndex] ?? heroSpotlight[0]

  const featuredItems = useMemo(() => activeItems.slice(0, 4), [activeItems])

  const newArrivals = useMemo(
    () =>
      [...activeItems]
        .sort((a, b) => {
          if (a.createdAt && b.createdAt) {
            return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          }
          return Number(b.ItemId) - Number(a.ItemId)
        })
        .slice(0, 4),
    [activeItems]
  )

  const dynamicCategories = useMemo(() => {
    const map = new Map<string, number>()
    for (const item of activeItems) {
      const cat = getItemCategory(item)
      if (cat) {
        map.set(cat, (map.get(cat) ?? 0) + 1)
      }
    }
    return Array.from(map.entries()).map(([name, count]) => ({ name, count }))
  }, [activeItems])

  const collections = useMemo(() => {
    if (dynamicCategories.length > 0) {
      return dynamicCategories.slice(0, 4).map((cat, idx) => ({
        index: String(idx + 1).padStart(2, "0"),
        title: cat.name,
        subtitle: `${cat.count} ${cat.count === 1 ? "SKU" : "SKUs"} stocked`,
        to: `/shop?category=${encodeURIComponent(cat.name)}`,
        icon: LayoutGridIcon,
      }))
    }

    const lowStockCount = activeItems.filter((i) => {
      const q = getItemStock(i)
      return q > 0 && q <= LOW_STOCK_THRESHOLD
    }).length
    const under50Count = activeItems.filter((i) => getItemPrice(i) < 50).length
    const premiumCount = activeItems.filter((i) => getItemPrice(i) >= 50).length

    return [
      {
        index: "01",
        title: "Ready to Ship",
        subtitle: `${inStockCount} items on shelf`,
        to: "/shop?filter=in-stock",
        icon: BoxesIcon,
      },
      {
        index: "02",
        title: "Everyday Under $50",
        subtitle: `${under50Count} accessible picks`,
        to: "/shop?filter=under-50",
        icon: TagIcon,
      },
      {
        index: "03",
        title: "Studio & Reserve",
        subtitle: `${premiumCount} items $50+`,
        to: "/shop?filter=premium",
        icon: LayoutGridIcon,
      },
      {
        index: "04",
        title: "Last Few Units",
        subtitle: `${lowStockCount} low-stock alerts`,
        to: "/shop?filter=low-stock",
        icon: BoxesIcon,
      },
    ]
  }, [activeItems, dynamicCategories, inStockCount])

  const spotlightStock = selectedSpotlight ? getItemStock(selectedSpotlight) : 0
  const spotlightInCart = selectedSpotlight ? getItemQuantity(selectedSpotlight.ItemId) : 0
  const maxAddable = Math.max(0, spotlightStock - spotlightInCart)
  const allInStock = totalCount > 0 && inStockCount === totalCount

  const handleSpotlightAdd = () => {
    if (!selectedSpotlight || maxAddable <= 0) return
    addItem(selectedSpotlight, Math.min(spotlightQty, maxAddable))
    setJustAdded(true)
    setSpotlightQty(1)
  }

  return (
    <div className="flex flex-col">
      {/* Editorial Hero */}
      <section className="bg-paper-grid relative border-b border-foreground/12">
        <div className="mx-auto grid w-full max-w-[1360px] items-center gap-10 px-4 py-12 sm:px-6 md:py-16 lg:grid-cols-12 lg:gap-12 lg:px-8 lg:py-20">
          {/* Left: Clear visual hierarchy & standout Burnt Orange CTA */}
          <div className="space-y-6 lg:col-span-6">
            <div className="inline-flex items-center gap-2.5 rounded-full border border-foreground/15 bg-card px-3.5 py-1.5 text-[11px] font-semibold tracking-[0.12em] text-foreground uppercase">
              <span className="size-2 rounded-full bg-primary" />
              <span>KILN &amp; CO. · Live Shelf Inventory</span>
            </div>

            <div className="space-y-4">
              <h1 className="text-4xl font-bold leading-[1.03] tracking-[-0.03em] text-foreground sm:text-5xl lg:text-[3.5rem]">
                Goods stocked live.{" "}
                <span className="text-primary">Ready at the counter.</span>
              </h1>
              <p className="max-w-lg text-base leading-relaxed text-muted-foreground sm:text-lg">
                Browse real-time shelf quantities, inspect item specifications, and
                order directly for walk-in pickup or counter dispatch.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-1">
              <Button
                size="lg"
                className="h-12 rounded-xl border border-foreground/20 px-7 text-sm font-bold tracking-wide shadow-[3px_3px_0px_0px_var(--foreground)] transition-all hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[2px_2px_0px_0px_var(--foreground)]"
                render={<Link to="/shop" />}
              >
                <ShoppingBagIcon className="size-4" />
                Shop the Catalog
                <ArrowRightIcon className="size-4" />
              </Button>
              <Link
                to="/orders"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-foreground underline-offset-4 transition-colors hover:text-primary hover:underline"
              >
                Track an order
                <ArrowUpRightIcon className="size-4" />
              </Link>
            </div>

            {/* Tightened counter ledger */}
            <dl className="grid max-w-md grid-cols-3 gap-4 border-t border-foreground/12 pt-5">
              <div>
                <dt className="text-[11px] font-medium tracking-[0.1em] text-muted-foreground uppercase">
                  Availability
                </dt>
                <dd className="mt-1 text-xl font-bold tracking-tight tabular-nums text-foreground sm:text-2xl">
                  {itemsQuery.isLoading ? "—" : `${inStockCount} / ${totalCount}`}
                </dd>
                <p className="mt-0.5 text-[11px] text-muted-foreground">
                  {allInStock ? "All items available" : "Ready on shelf"}
                </p>
              </div>
              <div className="border-l border-foreground/12 pl-4">
                <dt className="text-[11px] font-medium tracking-[0.1em] text-muted-foreground uppercase">
                  Dispatch
                </dt>
                <dd className="mt-1 text-xl font-bold tracking-tight text-primary sm:text-2xl">
                  Same-Day
                </dd>
                <p className="mt-0.5 text-[11px] text-muted-foreground">
                  Walk-in or local
                </p>
              </div>
              <div className="border-l border-foreground/12 pl-4">
                <dt className="text-[11px] font-medium tracking-[0.1em] text-muted-foreground uppercase">
                  Counter
                </dt>
                <dd className="mt-1 text-xl font-bold tracking-tight text-foreground sm:text-2xl">
                  Siem Reap
                </dd>
                <p className="mt-0.5 text-[11px] text-muted-foreground">
                  Svay DangKum
                </p>
              </div>
            </dl>
          </div>

          {/* Right: Real Product Use-Case Showcase (interactive live item specimen) */}
          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-2xl border border-foreground/15 bg-card shadow-[6px_6px_0px_0px_var(--foreground)]">
              {/* Top specimen bar */}
              <div className="flex items-center justify-between border-b border-foreground/12 bg-secondary/70 px-4 py-3 sm:px-5">
                <div className="flex items-center gap-2.5">
                  <span className="text-xs font-bold tracking-[0.12em] text-foreground uppercase">
                    On the Counter Now
                  </span>
                  {selectedSpotlight && (
                    <span className="rounded-md bg-foreground px-2 py-0.5 font-mono text-xs font-semibold text-background">
                      SKU #{String(selectedSpotlight.ItemId)}
                    </span>
                  )}
                </div>
                <Link
                  to="/shop"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                >
                  Full catalog
                  <ArrowRightIcon className="size-3.5" />
                </Link>
              </div>

              {itemsQuery.isLoading ? (
                <div className="space-y-4 p-5">
                  <div className="h-60 animate-pulse rounded-xl bg-muted" />
                  <div className="h-10 animate-pulse rounded-xl bg-muted" />
                </div>
              ) : !selectedSpotlight ? (
                <div className="flex h-72 flex-col items-center justify-center p-6 text-center">
                  <BoxesIcon className="mb-2 size-8 text-muted-foreground" />
                  <p className="text-sm font-semibold text-foreground">
                    Live shelf items appear here
                  </p>
                  <p className="mt-1 max-w-xs text-xs text-muted-foreground">
                    {itemsQuery.isError
                      ? getErrorMessage(itemsQuery.error, "Unable to reach inventory API.")
                      : "Add items in the Admin Console to feature them on the counter."}
                  </p>
                </div>
              ) : (
                <div className="p-4 sm:p-5">
                  <div className="grid gap-5 sm:grid-cols-12">
                    <Link
                      to={`/products/${selectedSpotlight.ItemId}`}
                      className="group relative aspect-[4/3] overflow-hidden rounded-xl border border-foreground/12 sm:col-span-6 sm:aspect-auto sm:min-h-60"
                    >
                      <ProductVisual
                        item={selectedSpotlight}
                        className="h-full w-full"
                      />
                    </Link>

                    <div className="flex flex-col justify-between gap-3 sm:col-span-6">
                      <div className="space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-semibold tracking-[0.12em] text-primary uppercase">
                            {getItemCategory(selectedSpotlight) || "Counter Pick"}
                          </span>
                          <StockBadge quantity={spotlightStock} />
                        </div>

                        <Link
                          to={`/products/${selectedSpotlight.ItemId}`}
                          className="block text-xl font-bold leading-snug tracking-tight text-foreground transition-colors hover:text-primary"
                        >
                          {selectedSpotlight.ItemName}
                        </Link>

                        <p className="line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                          {getStorefrontDescription(selectedSpotlight)}
                        </p>
                      </div>

                      <div className="border-t border-foreground/12">
                        <div className="flex items-baseline justify-between py-3.5">
                          <span className="text-xs font-medium text-muted-foreground">
                            Unit Price
                          </span>
                          <span className="text-2xl font-bold tracking-tight tabular-nums text-foreground">
                            {formatCurrency(getItemPrice(selectedSpotlight))}
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          {/* Compact quantity stepper */}
                          <div className="flex h-10 items-center rounded-lg border border-foreground/20 bg-background">
                            <button
                              type="button"
                              aria-label="Decrease quantity"
                              disabled={spotlightQty <= 1 || maxAddable <= 0}
                              onClick={() => setSpotlightQty((q) => Math.max(1, q - 1))}
                              className="flex h-full w-8 items-center justify-center text-foreground transition-colors hover:bg-muted disabled:opacity-40"
                            >
                              <MinusIcon className="size-3.5" />
                            </button>
                            <span className="w-7 text-center text-xs font-bold tabular-nums">
                              {spotlightQty}
                            </span>
                            <button
                              type="button"
                              aria-label="Increase quantity"
                              disabled={spotlightQty >= maxAddable || maxAddable <= 0}
                              onClick={() =>
                                setSpotlightQty((q) => Math.min(maxAddable, q + 1))
                              }
                              className="flex h-full w-8 items-center justify-center text-foreground transition-colors hover:bg-muted disabled:opacity-40"
                            >
                              <PlusIcon className="size-3.5" />
                            </button>
                          </div>

                          <Button
                            className="h-10 flex-1 rounded-lg font-semibold"
                            disabled={spotlightStock <= 0 || maxAddable <= 0}
                            onClick={handleSpotlightAdd}
                          >
                            {spotlightStock <= 0 ? (
                              "Out of Stock"
                            ) : justAdded ? (
                              <>
                                <CheckIcon className="size-4" />
                                Added ✓
                              </>
                            ) : (
                              <>
                                <ShoppingBagIcon className="size-4" />
                                Add to Bag
                              </>
                            )}
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Interactive switcher for top 3 live items */}
                  {heroSpotlight.length > 1 && (
                    <div className="mt-4 grid grid-cols-3 gap-2 border-t border-foreground/10 pt-4">
                      {heroSpotlight.map((item, idx) => {
                        const isSelected = idx === spotlightIndex
                        return (
                          <button
                            key={String(item.ItemId)}
                            type="button"
                            aria-pressed={isSelected}
                            onClick={() => setSpotlightIndex(idx)}
                            className={cn(
                              "flex flex-col rounded-lg border px-3 py-2 text-left transition-all focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none",
                              isSelected
                                ? "border-foreground bg-foreground text-background shadow-xs"
                                : "border-foreground/15 bg-background/70 text-foreground hover:border-foreground/35 hover:bg-secondary/80"
                            )}
                          >
                            <span
                              className={cn(
                                "font-mono text-xs font-bold tabular-nums",
                                isSelected ? "text-[#fdba74]" : "text-muted-foreground"
                              )}
                            >
                              0{idx + 1} · {formatCurrency(getItemPrice(item))}
                            </span>
                            <span className="mt-0.5 truncate text-xs font-semibold">
                              {item.ItemName}
                            </span>
                          </button>
                        )
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Curated Collections */}
      <section
        id="categories"
        className="mx-auto w-full max-w-[1360px] scroll-mt-20 px-4 py-14 sm:px-6 lg:px-8"
      >
        <div className="mb-8 flex flex-col justify-between gap-3 border-b border-foreground/12 pb-5 sm:flex-row sm:items-end">
          <div>
            <p className="text-[11px] font-bold tracking-[0.14em] text-primary uppercase">
              Shelf Index
            </p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
              {dynamicCategories.length > 0 ? "Shop by Category" : "Browse by Availability"}
            </h2>
          </div>
          <Button
            variant="outline"
            size="sm"
            className="self-start rounded-lg sm:self-auto"
            render={<Link to="/shop" />}
          >
            View full catalog
            <ArrowRightIcon className="size-4" />
          </Button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {collections.map((col) => (
            <Link
              key={col.title}
              to={col.to}
              className="group flex flex-col justify-between gap-5 rounded-xl border border-foreground/15 bg-card p-5 transition-all hover:-translate-y-0.5 hover:border-foreground hover:shadow-[4px_4px_0px_0px_var(--foreground)]"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold text-primary">
                  {col.index}
                </span>
                <ArrowUpRightIcon className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary" />
              </div>
              <div>
                <h3 className="truncate text-base font-bold tracking-tight text-foreground">
                  {col.title}
                </h3>
                <p className="mt-1 truncate text-xs text-muted-foreground">
                  {col.subtitle}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section className="mx-auto w-full max-w-[1360px] px-4 pb-16 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col justify-between gap-3 border-b border-foreground/12 pb-5 sm:flex-row sm:items-end">
          <div>
            <p className="text-[11px] font-bold tracking-[0.14em] text-primary uppercase">
              Counter Picks
            </p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
              Featured Goods
            </h2>
          </div>
          <Button
            size="sm"
            className="self-start rounded-lg font-semibold sm:self-auto"
            render={<Link to="/shop" />}
          >
            Explore all items
            <ArrowRightIcon className="size-4" />
          </Button>
        </div>

        {itemsQuery.isLoading ? (
          <ProductCardSkeleton count={4} />
        ) : itemsQuery.isError ? (
          <div className="flex flex-col items-center gap-3 rounded-xl border border-foreground/15 bg-card px-6 py-12 text-center">
            <p className="text-sm font-medium text-destructive">
              {getErrorMessage(itemsQuery.error, "Failed to load products from the backend.")}
            </p>
            <Button variant="outline" size="sm" onClick={() => itemsQuery.refetch()}>
              <RefreshCwIcon className="size-4" />
              Try again
            </Button>
          </div>
        ) : featuredItems.length === 0 ? (
          <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-foreground/20 bg-muted/30 px-6 py-12 text-center">
            <BoxesIcon className="size-8 text-muted-foreground" />
            <p className="text-sm font-semibold">No products available yet</p>
            <p className="text-xs text-muted-foreground">
              Add items in the Admin Console to display them here automatically.
            </p>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {featuredItems.map((item) => (
              <ProductCard key={String(item.ItemId)} item={item} badgeLabel="Pick" />
            ))}
          </div>
        )}
      </section>

      {/* Ink Black Contrast Band — Real Product & Counter Use Cases */}
      <section className="border-y border-foreground/15 bg-foreground text-background">
        <div className="mx-auto w-full max-w-[1360px] px-4 py-16 sm:px-6 lg:px-8">
          <div className="mb-10 flex flex-col justify-between gap-6 border-b border-background/15 pb-8 lg:flex-row lg:items-end">
            <div className="max-w-2xl space-y-2.5">
              <p className="text-[11px] font-bold tracking-[0.14em] text-primary uppercase">
                How Customers Order
              </p>
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
                Built for both single pickups and bulk counter runs.
              </h2>
            </div>
            <Button
              size="lg"
              className="h-12 shrink-0 self-start rounded-xl px-7 font-bold lg:self-auto"
              render={<Link to="/pos" />}
            >
              Launch Counter POS
              <ArrowRightIcon className="size-4" />
            </Button>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            {USE_CASE_WORKFLOWS.map((wf) => (
              <div
                key={wf.step}
                className="flex flex-col justify-between gap-4 rounded-xl border border-background/15 bg-background/5 p-6"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-primary">
                    {wf.step}
                  </span>
                  <span className="text-[11px] font-medium tracking-[0.1em] text-background/60 uppercase">
                    {wf.label}
                  </span>
                </div>
                <div className="space-y-2">
                  <h3 className="text-lg font-bold tracking-tight text-background">
                    {wf.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-background/70">
                    {wf.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* New Arrivals */}
      {newArrivals.length > 0 && (
        <section className="mx-auto w-full max-w-[1360px] px-4 py-16 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-col justify-between gap-3 border-b border-foreground/12 pb-5 sm:flex-row sm:items-end">
            <div>
              <p className="text-[11px] font-bold tracking-[0.14em] text-primary uppercase">
                Latest Restock
              </p>
              <h2 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
                New Arrivals
              </h2>
            </div>
            <Button
              variant="outline"
              size="sm"
              className="self-start rounded-lg sm:self-auto"
              render={<Link to="/shop" />}
            >
              Browse full shelf
              <ArrowRightIcon className="size-4" />
            </Button>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {newArrivals.map((item) => (
              <ProductCard key={String(item.ItemId)} item={item} badgeLabel="New" />
            ))}
          </div>
        </section>
      )}

      {/* Storefront Notes / About */}
      <section
        id="about"
        className="scroll-mt-20 border-t border-foreground/12 bg-secondary/50"
      >
        <div className="mx-auto grid w-full max-w-[1360px] gap-8 px-4 py-14 sm:px-6 md:grid-cols-3 lg:px-8">
          <div className="space-y-2 border-l-2 border-primary pl-4">
            <p className="text-[11px] font-bold tracking-[0.14em] text-primary uppercase">
              Pickup Counter
            </p>
            <h3 className="text-base font-bold text-foreground">
              Svay DangKum, Siem Reap
            </h3>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Walk in to inspect items in person or reserve online and collect directly from our counter.
            </p>
            <p className="inline-flex items-center gap-1.5 pt-1 text-xs font-medium text-foreground">
              <MapPinIcon className="size-3.5 text-primary" />
              Open Daily · Direct Counter Service
            </p>
          </div>

          <div className="space-y-2 border-l-2 border-foreground/25 pl-4">
            <p className="text-[11px] font-bold tracking-[0.14em] text-muted-foreground uppercase">
              Live Stock Guarantee
            </p>
            <h3 className="text-base font-bold text-foreground">
              No Phantom Inventory
            </h3>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Every price, SKU, and unit count is read live from our connected PostgreSQL catalog.
            </p>
          </div>

          <div className="space-y-2 border-l-2 border-foreground/25 pl-4">
            <p className="text-[11px] font-bold tracking-[0.14em] text-muted-foreground uppercase">
              Orders &amp; Accounts
            </p>
            <h3 className="text-base font-bold text-foreground">
              Track Every Receipt
            </h3>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Review past orders, itemized totals, and fulfillment status anytime in Order History.
            </p>
          </div>
        </div>
      </section>
    </div>
  )
}
