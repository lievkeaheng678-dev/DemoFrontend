import { useMemo } from "react"
import { Link } from "react-router-dom"
import {
  ArrowRightIcon,
  BadgePercentIcon,
  BoxesIcon,
  HeadphonesIcon,
  LayoutGridIcon,
  RefreshCwIcon,
  ShieldCheckIcon,
  ShoppingBagIcon,
  SparklesIcon,
  TagIcon,
  TruckIcon,
  ZapIcon,
} from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ProductCard } from "@/components/products/ProductCard"
import { ProductCardSkeleton } from "@/components/products/ProductCardSkeleton"
import { ProductVisual } from "@/components/products/ProductVisual"
import { useItems } from "@/hooks/useItem"
import { getErrorMessage } from "@/services/lib/axios"
import {
  formatCurrency,
  getItemCategory,
  getItemPrice,
  getItemStock,
  LOW_STOCK_THRESHOLD,
} from "@/utils/format"

const BENEFITS = [
  {
    icon: TruckIcon,
    title: "Fast Fulfillment",
    description: "In-stock items ship promptly or are ready for instant pickup at our POS counter.",
  },
  {
    icon: ShieldCheckIcon,
    title: "Live Stock Accuracy",
    description: "Every price and quantity is pulled directly from our connected inventory system.",
  },
  {
    icon: BadgePercentIcon,
    title: "Transparent Pricing",
    description: "Clear unit prices with optional discounts applied directly inside checkout.",
  },
  {
    icon: HeadphonesIcon,
    title: "Dedicated Support",
    description: "Direct assistance for bulk orders, delivery inquiries, and customer accounts.",
  },
]

export default function HomePage() {
  const itemsQuery = useItems("", 1, 24)
  const serverItems = itemsQuery.data?.data
  const totalCount = itemsQuery.data?.pagination?.total ?? (serverItems?.length ?? 0)

  const activeItems = useMemo(
    () => (serverItems ?? []).filter((item) => item.isActive !== false),
    [serverItems]
  )

  const featuredItems = useMemo(() => activeItems.slice(0, 4), [activeItems])

  const heroSpotlight = useMemo(() => {
    const inStock = activeItems.filter((item) => getItemStock(item) > 0)
    return (inStock.length > 0 ? inStock : activeItems).slice(0, 3)
  }, [activeItems])

  const bestValueItems = useMemo(
    () =>
      [...activeItems]
        .filter((item) => getItemStock(item) > 0)
        .sort((a, b) => getItemStock(b) - getItemStock(a))
        .slice(0, 4),
    [activeItems]
  )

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
      return dynamicCategories.slice(0, 4).map((cat) => ({
        title: cat.name,
        subtitle: `${cat.count} ${cat.count === 1 ? "item" : "items"} available`,
        to: `/shop?category=${encodeURIComponent(cat.name)}`,
        icon: LayoutGridIcon,
      }))
    }

    const inStockCount = activeItems.filter((i) => getItemStock(i) > 0).length
    const lowStockCount = activeItems.filter((i) => {
      const q = getItemStock(i)
      return q > 0 && q <= LOW_STOCK_THRESHOLD
    }).length
    const under50Count = activeItems.filter((i) => getItemPrice(i) < 50).length
    const premiumCount = activeItems.filter((i) => getItemPrice(i) >= 50).length

    return [
      {
        title: "In Stock Ready",
        subtitle: `${inStockCount} items ready to order`,
        to: "/shop?filter=in-stock",
        icon: BoxesIcon,
      },
      {
        title: "Value Picks",
        subtitle: `${under50Count} items under $50`,
        to: "/shop?filter=under-50",
        icon: TagIcon,
      },
      {
        title: "Premium Selection",
        subtitle: `${premiumCount} items $50 and above`,
        to: "/shop?filter=premium",
        icon: SparklesIcon,
      },
      {
        title: "Limited Stock",
        subtitle: `${lowStockCount} running low soon`,
        to: "/shop?filter=low-stock",
        icon: ZapIcon,
      },
    ]
  }, [activeItems, dynamicCategories])

  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b bg-gradient-to-b from-muted/50 via-background to-background">
        <div className="pointer-events-none absolute -top-24 left-1/2 h-72 w-[780px] -translate-x-1/2 rounded-full bg-primary/10 blur-3xl dark:bg-primary/15" />

        <div className="relative mx-auto grid w-full max-w-[1360px] items-center gap-10 px-4 py-14 sm:px-6 md:py-20 lg:grid-cols-12 lg:gap-12 lg:px-8">
          <div className="space-y-6 lg:col-span-6">
            <Badge
              variant="secondary"
              className="gap-1.5 border border-primary/20 bg-primary/8 px-3 py-1 text-xs font-medium text-primary"
            >
              <SparklesIcon className="size-3.5" />
              Live Inventory · {totalCount > 0 ? `${totalCount} Products Available` : "Direct Ordering"}
            </Badge>

            <h1 className="text-4xl font-bold leading-[1.08] tracking-tight text-foreground sm:text-5xl lg:text-6xl">
              Effortless shopping &amp; instant POS ordering.
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              Browse live products with real-time stock visibility, inspect full item
              details, and place orders seamlessly from one modern storefront.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Button size="lg" className="h-11 rounded-xl px-6 text-sm font-semibold" render={<Link to="/shop" />}>
                <ShoppingBagIcon className="size-4" />
                Shop Now
              </Button>
              <Button
                variant="outline"
                size="lg"
                className="h-11 rounded-xl px-6 text-sm font-semibold"
                render={<Link to="/pos" />}
              >
                Open POS Terminal
                <ArrowRightIcon className="size-4" />
              </Button>
            </div>

            <div className="flex flex-wrap items-center gap-6 border-t border-border/60 pt-6 text-xs text-muted-foreground sm:text-sm">
              <div>
                <p className="text-lg font-bold tracking-tight tabular-nums text-foreground">
                  {itemsQuery.isLoading ? "—" : totalCount}
                </p>
                <p>Live catalog items</p>
              </div>
              <div className="h-8 w-px bg-border" />
              <div>
                <p className="text-lg font-bold tracking-tight tabular-nums text-foreground">
                  {itemsQuery.isLoading
                    ? "—"
                    : activeItems.filter((i) => getItemStock(i) > 0).length}
                </p>
                <p>Ready to ship</p>
              </div>
              <div className="h-8 w-px bg-border" />
              <div>
                <p className="text-lg font-bold tracking-tight text-foreground">Instant</p>
                <p>Cart &amp; POS checkout</p>
              </div>
            </div>
          </div>

          {/* Hero Spotlight Panel */}
          <div className="lg:col-span-6">
            <div className="rounded-3xl border bg-card/85 p-4 shadow-xl shadow-primary/5 backdrop-blur-sm sm:p-5">
              <div className="mb-4 flex items-center justify-between px-1">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Live Highlights
                  </p>
                  <p className="text-sm font-semibold text-foreground">
                    Popular items from inventory
                  </p>
                </div>
                <Button variant="ghost" size="sm" className="rounded-lg" render={<Link to="/shop" />}>
                  See all
                  <ArrowRightIcon className="size-3.5" />
                </Button>
              </div>

              {itemsQuery.isLoading ? (
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="h-56 animate-pulse rounded-2xl bg-muted sm:row-span-2" />
                  <div className="h-[106px] animate-pulse rounded-2xl bg-muted" />
                  <div className="h-[106px] animate-pulse rounded-2xl bg-muted" />
                </div>
              ) : heroSpotlight.length === 0 ? (
                <div className="flex h-56 flex-col items-center justify-center rounded-2xl border border-dashed bg-muted/30 p-6 text-center">
                  <BoxesIcon className="mb-2 size-8 text-muted-foreground" />
                  <p className="text-sm font-medium text-foreground">
                    Catalog items will appear here
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {itemsQuery.isError
                      ? getErrorMessage(itemsQuery.error, "Unable to reach inventory API.")
                      : "No products are currently available."}
                  </p>
                </div>
              ) : (
                <div className="grid gap-3 sm:grid-cols-2">
                  {heroSpotlight[0] && (
                    <Link
                      to={`/products/${heroSpotlight[0].ItemId}`}
                      className="group relative flex flex-col overflow-hidden rounded-2xl border bg-background transition-all hover:border-primary/40 hover:shadow-md sm:row-span-2"
                    >
                      <div className="aspect-[4/3] w-full flex-1 overflow-hidden border-b">
                        <ProductVisual
                          item={heroSpotlight[0]}
                          className="h-full min-h-40 w-full"
                        />
                      </div>
                      <div className="p-4">
                        <p className="text-[11px] font-medium uppercase tracking-wide text-primary">
                          Featured Pick
                        </p>
                        <h3 className="mt-0.5 truncate text-base font-semibold text-foreground">
                          {heroSpotlight[0].ItemName}
                        </h3>
                        <div className="mt-2 flex items-center justify-between">
                          <span className="text-lg font-bold tabular-nums">
                            {formatCurrency(getItemPrice(heroSpotlight[0]))}
                          </span>
                          <span className="text-xs text-muted-foreground tabular-nums">
                            {getItemStock(heroSpotlight[0])} in stock
                          </span>
                        </div>
                      </div>
                    </Link>
                  )}

                  {heroSpotlight.slice(1, 3).map((item) => (
                    <Link
                      key={String(item.ItemId)}
                      to={`/products/${item.ItemId}`}
                      className="group flex items-center gap-3.5 rounded-2xl border bg-background p-3 transition-all hover:border-primary/40 hover:shadow-md"
                    >
                      <div className="size-20 shrink-0 overflow-hidden rounded-xl border">
                        <ProductVisual
                          item={item}
                          size="sm"
                          showStockOverlay={false}
                          className="h-full w-full"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <h3 className="truncate text-sm font-semibold text-foreground">
                          {item.ItemName}
                        </h3>
                        <p className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">
                          {item.Description || "Available now"}
                        </p>
                        <div className="mt-2 flex items-center justify-between">
                          <span className="text-sm font-bold tabular-nums">
                            {formatCurrency(getItemPrice(item))}
                          </span>
                          <ArrowRightIcon className="size-3.5 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Categories / Collections */}
      <section
        id="categories"
        className="mx-auto w-full max-w-[1360px] scroll-mt-20 px-4 py-14 sm:px-6 lg:px-8"
      >
        <div className="mb-8 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-primary">
              Browse Collections
            </p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
              {dynamicCategories.length > 0 ? "Shop by Category" : "Curated Collections"}
            </h2>
          </div>
          <Button variant="ghost" className="self-start rounded-xl sm:self-auto" render={<Link to="/shop" />}>
            View full catalog
            <ArrowRightIcon className="size-4" />
          </Button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {collections.map((col) => {
            const Icon = col.icon
            return (
              <Link
                key={col.title}
                to={col.to}
                className="group flex items-center gap-4 rounded-2xl border bg-card p-5 transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md"
              >
                <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                  <Icon className="size-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="truncate text-sm font-semibold text-foreground">
                    {col.title}
                  </h3>
                  <p className="mt-0.5 truncate text-xs text-muted-foreground">
                    {col.subtitle}
                  </p>
                </div>
                <ArrowRightIcon className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
              </Link>
            )
          })}
        </div>
      </section>

      {/* Featured Products */}
      <section className="mx-auto w-full max-w-[1360px] px-4 py-6 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-primary">
              Store Picks
            </p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
              Featured Products
            </h2>
          </div>
          <Button variant="outline" size="sm" className="self-start rounded-xl sm:self-auto" render={<Link to="/shop" />}>
            Explore all items
            <ArrowRightIcon className="size-4" />
          </Button>
        </div>

        {itemsQuery.isLoading ? (
          <ProductCardSkeleton count={4} />
        ) : itemsQuery.isError ? (
          <div className="flex flex-col items-center gap-3 rounded-2xl border bg-card px-6 py-12 text-center">
            <p className="text-sm font-medium text-destructive">
              {getErrorMessage(itemsQuery.error, "Failed to load products from the backend.")}
            </p>
            <Button variant="outline" size="sm" onClick={() => itemsQuery.refetch()}>
              <RefreshCwIcon className="size-4" />
              Try again
            </Button>
          </div>
        ) : featuredItems.length === 0 ? (
          <div className="flex flex-col items-center gap-2 rounded-2xl border border-dashed bg-muted/20 px-6 py-12 text-center">
            <BoxesIcon className="size-8 text-muted-foreground" />
            <p className="text-sm font-medium">No products available yet</p>
            <p className="text-xs text-muted-foreground">
              Add items in the Admin Console to display them here automatically.
            </p>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {featuredItems.map((item) => (
              <ProductCard key={String(item.ItemId)} item={item} badgeLabel="Featured" />
            ))}
          </div>
        )}
      </section>

      {/* Special Promotion Banner */}
      <section className="mx-auto w-full max-w-[1360px] px-4 py-14 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-primary px-6 py-10 text-primary-foreground shadow-lg sm:px-10 md:py-14 lg:px-14">
          <div className="pointer-events-none absolute -right-20 -bottom-20 size-80 rounded-full bg-primary-foreground/10 blur-2xl" />
          <div className="relative flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-2xl space-y-3">
              <Badge className="bg-primary-foreground/15 text-primary-foreground hover:bg-primary-foreground/20">
                <BadgePercentIcon className="size-3.5" />
                Flexible Checkout Discounts
              </Badge>
              <h2 className="text-2xl font-bold tracking-tight sm:text-3xl md:text-4xl">
                Ordering for a team, retail counter, or bulk purchase?
              </h2>
              <p className="text-sm leading-relaxed text-primary-foreground/80 sm:text-base">
                Switch to our dedicated POS interface to rapidly add multiple products,
                apply percentage or fixed discounts, select customer records, and generate
                an order receipt in seconds.
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap gap-3">
              <Button
                size="lg"
                variant="secondary"
                className="h-11 rounded-xl px-6 font-semibold"
                render={<Link to="/pos" />}
              >
                Launch POS Order
                <ArrowRightIcon className="size-4" />
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Best-Selling / Top Stocked */}
      {bestValueItems.length > 0 && (
        <section className="mx-auto w-full max-w-[1360px] px-4 py-6 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-primary">
                Most Available
              </p>
              <h2 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
                Best-Selling &amp; Ready Stock
              </h2>
            </div>
            <Button variant="ghost" className="self-start rounded-xl sm:self-auto" render={<Link to="/shop?sort=stock-desc" />}>
              View more
              <ArrowRightIcon className="size-4" />
            </Button>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {bestValueItems.map((item) => (
              <ProductCard key={String(item.ItemId)} item={item} />
            ))}
          </div>
        </section>
      )}

      {/* New Arrivals */}
      {newArrivals.length > 0 && (
        <section className="mx-auto w-full max-w-[1360px] px-4 py-12 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-primary">
                Recently Added
              </p>
              <h2 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
                New Arrivals
              </h2>
            </div>
            <Button variant="ghost" className="self-start rounded-xl sm:self-auto" render={<Link to="/shop" />}>
              Browse catalog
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

      {/* Customer Benefits / About */}
      <section
        id="about"
        className="mt-6 scroll-mt-20 border-t bg-muted/30"
      >
        <div className="mx-auto w-full max-w-[1360px] px-4 py-16 sm:px-6 lg:px-8">
          <div className="mx-auto mb-10 max-w-2xl text-center">
            <p className="text-xs font-semibold uppercase tracking-wider text-primary">
              Why Shop With Us
            </p>
            <h2 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
              Built for fast, reliable customer ordering
            </h2>
            <p className="mt-2 text-sm text-muted-foreground sm:text-base">
              Seamless connection between live warehouse inventory, online browsing, and
              in-store point-of-sale checkout.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {BENEFITS.map((benefit) => {
              const Icon = benefit.icon
              return (
                <div
                  key={benefit.title}
                  className="rounded-2xl border bg-card p-6 transition-colors hover:border-primary/30"
                >
                  <div className="mb-4 flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                    <Icon className="size-5" />
                  </div>
                  <h3 className="text-base font-semibold text-foreground">
                    {benefit.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                    {benefit.description}
                  </p>
                </div>
              )
            })}
          </div>
        </div>
      </section>
    </div>
  )
}
