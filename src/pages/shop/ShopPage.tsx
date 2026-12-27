import { useEffect, useMemo, useState } from "react"
import { useSearchParams } from "react-router-dom"
import {
  BoxesIcon,
  RefreshCwIcon,
  SearchIcon,
  SlidersHorizontalIcon,
  XIcon,
} from "lucide-react"
import { useDebounce } from "use-debounce"
import { cn } from "cn"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { ProductCard } from "@/components/products/ProductCard"
import { ProductCardSkeleton } from "@/components/products/ProductCardSkeleton"
import { useItems } from "@/hooks/useItem"
import { getErrorMessage } from "@/services/lib/axios"
import {
  getItemCategory,
  getItemPrice,
  getItemStock,
  LOW_STOCK_THRESHOLD,
} from "@/utils/format"

type StockFilter = "all" | "in-stock" | "low-stock" | "under-50" | "premium"
type SortKey = "featured" | "price-asc" | "price-desc" | "stock-desc" | "name-asc"

const FILTER_CHIPS: Array<{ id: StockFilter; label: string }> = [
  { id: "all", label: "All Items" },
  { id: "in-stock", label: "In Stock" },
  { id: "low-stock", label: "Low Stock" },
  { id: "under-50", label: "Under $50" },
  { id: "premium", label: "$50+" },
]

export default function ShopPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const initialFilter = (searchParams.get("filter") as StockFilter) || "all"
  const initialSort = (searchParams.get("sort") as SortKey) || "featured"
  const initialCategory = searchParams.get("category") || "All"

  const [searchInput, setSearchInput] = useState(searchParams.get("q") || "")
  const urlQuery = searchParams.get("q") || ""
  useEffect(() => {
    setSearchInput(urlQuery)
    setPage(1)
  }, [urlQuery])
  const [filter, setFilter] = useState<StockFilter>(
    FILTER_CHIPS.some((c) => c.id === initialFilter) ? initialFilter : "all"
  )
  const [selectedCategory, setSelectedCategory] = useState(initialCategory)
  const [sort, setSort] = useState<SortKey>(initialSort)
  const [page, setPage] = useState(1)
  const limit = 12

  const [debouncedSearch] = useDebounce(searchInput.trim(), 350)
  const itemsQuery = useItems(debouncedSearch, page, limit)
  const serverItems = itemsQuery.data?.data
  const pagination = itemsQuery.data?.pagination

  const categories = useMemo(() => {
    const set = new Set<string>()
    for (const item of serverItems ?? []) {
      const cat = getItemCategory(item)
      if (cat) set.add(cat)
    }
    return Array.from(set).sort()
  }, [serverItems])

  const filteredItems = useMemo(() => {
    let list = (serverItems ?? []).filter((item) => item.isActive !== false)

    if (selectedCategory !== "All") {
      list = list.filter((item) => getItemCategory(item) === selectedCategory)
    }

    switch (filter) {
      case "in-stock":
        list = list.filter((item) => getItemStock(item) > 0)
        break
      case "low-stock":
        list = list.filter((item) => {
          const qty = getItemStock(item)
          return qty > 0 && qty <= LOW_STOCK_THRESHOLD
        })
        break
      case "under-50":
        list = list.filter((item) => getItemPrice(item) < 50)
        break
      case "premium":
        list = list.filter((item) => getItemPrice(item) >= 50)
        break
      default:
        break
    }

    const sorted = [...list]
    switch (sort) {
      case "price-asc":
        sorted.sort((a, b) => getItemPrice(a) - getItemPrice(b))
        break
      case "price-desc":
        sorted.sort((a, b) => getItemPrice(b) - getItemPrice(a))
        break
      case "stock-desc":
        sorted.sort((a, b) => getItemStock(b) - getItemStock(a))
        break
      case "name-asc":
        sorted.sort((a, b) => a.ItemName.localeCompare(b.ItemName))
        break
      default:
        break
    }

    return sorted
  }, [serverItems, selectedCategory, filter, sort])

  const updateFilter = (next: StockFilter) => {
    setFilter(next)
    const params = new URLSearchParams(searchParams)
    if (next === "all") params.delete("filter")
    else params.set("filter", next)
    setSearchParams(params, { replace: true })
  }

  const clearAllFilters = () => {
    setSearchInput("")
    setFilter("all")
    setSelectedCategory("All")
    setSort("featured")
    setPage(1)
    setSearchParams({}, { replace: true })
  }

  const hasActiveFilters =
    Boolean(searchInput.trim()) ||
    filter !== "all" ||
    selectedCategory !== "All" ||
    sort !== "featured"

  return (
    <div className="mx-auto w-full max-w-[1360px] px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-8 flex flex-col gap-2 border-b border-foreground/12 pb-6">
        <p className="text-[11px] font-bold tracking-[0.14em] text-primary uppercase">
          KILN &amp; CO. Shelf
        </p>
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Shop All Goods
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Live shelf quantities and pricing
              {pagination ? ` · ${pagination.total} total SKUs` : ""}.
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            className="self-start rounded-lg sm:self-auto"
            onClick={() => itemsQuery.refetch()}
            disabled={itemsQuery.isFetching}
          >
            <RefreshCwIcon
              className={cn("size-3.5", itemsQuery.isFetching && "animate-spin")}
            />
            Refresh Stock
          </Button>
        </div>
      </div>

      {/* Controls */}
      <div className="mb-6 space-y-4 rounded-xl border border-foreground/15 bg-card p-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <div className="relative flex-1">
            <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={searchInput}
              onChange={(e) => {
                setSearchInput(e.target.value)
                setPage(1)
              }}
              placeholder="Search products by name..."
              className="h-10 rounded-xl pr-9 pl-9"
            />
            {searchInput && (
              <button
                type="button"
                onClick={() => {
                  setSearchInput("")
                  setPage(1)
                }}
                aria-label="Clear search"
                className="absolute top-1/2 right-3 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                <XIcon className="size-4" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <SlidersHorizontalIcon className="size-4 shrink-0 text-muted-foreground" />
            <Select
              value={sort}
              onValueChange={(value) => {
                if (value) setSort(value as SortKey)
              }}
            >
              <SelectTrigger className="h-10 w-full rounded-xl md:w-48">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="featured">Featured</SelectItem>
                <SelectItem value="price-asc">Price: Low to High</SelectItem>
                <SelectItem value="price-desc">Price: High to Low</SelectItem>
                <SelectItem value="stock-desc">Highest Stock</SelectItem>
                <SelectItem value="name-asc">Name: A to Z</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {FILTER_CHIPS.map((chip) => (
              <button
                key={chip.id}
                type="button"
                onClick={() => updateFilter(chip.id)}
                className={cn(
                  "rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors",
                  filter === chip.id
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                {chip.label}
              </button>
            ))}

            {categories.length > 0 &&
              ["All", ...categories].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={cn(
                    "rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors",
                    selectedCategory === cat
                      ? "border-foreground bg-foreground text-background"
                      : "border-border bg-background text-muted-foreground hover:bg-muted hover:text-foreground"
                  )}
                >
                  {cat}
                </button>
              ))}
          </div>

          {hasActiveFilters && (
            <Button
              variant="ghost"
              size="xs"
              className="text-muted-foreground"
              onClick={clearAllFilters}
            >
              <XIcon className="size-3.5" />
              Reset filters
            </Button>
          )}
        </div>
      </div>

      {/* Results meta */}
      {!itemsQuery.isLoading && !itemsQuery.isError && (
        <p className="mb-4 text-xs text-muted-foreground">
          Showing <span className="font-semibold text-foreground">{filteredItems.length}</span>{" "}
          {filteredItems.length === 1 ? "product" : "products"}
          {debouncedSearch ? ` matching "${debouncedSearch}"` : ""}
        </p>
      )}

      {/* Grid */}
      {itemsQuery.isLoading ? (
        <ProductCardSkeleton count={8} />
      ) : itemsQuery.isError ? (
        <div className="flex flex-col items-center gap-3 rounded-2xl border bg-card px-6 py-14 text-center">
          <p className="text-sm font-medium text-destructive">
            {getErrorMessage(itemsQuery.error, "Unable to load products.")}
          </p>
          <Button variant="outline" size="sm" onClick={() => itemsQuery.refetch()}>
            Try again
          </Button>
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed bg-muted/20 px-6 py-16 text-center">
          <BoxesIcon className="size-10 text-muted-foreground" />
          <div className="space-y-1">
            <h2 className="text-base font-semibold">No products found</h2>
            <p className="text-sm text-muted-foreground">
              Try adjusting your search or clearing active filters.
            </p>
          </div>
          {hasActiveFilters && (
            <Button variant="outline" size="sm" onClick={clearAllFilters}>
              Clear all filters
            </Button>
          )}
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredItems.map((item) => (
            <ProductCard key={String(item.ItemId)} item={item} />
          ))}
        </div>
      )}

      {/* Pagination */}
      {pagination && pagination.totalPages > 1 && (
        <div className="mt-10 flex items-center justify-center gap-2">
          <Button
            variant="outline"
            size="sm"
            className="rounded-xl"
            disabled={page <= 1 || itemsQuery.isFetching}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
          >
            Previous
          </Button>
          <span className="px-3 text-sm text-muted-foreground tabular-nums">
            Page <strong className="text-foreground">{pagination.currentPage}</strong> of{" "}
            <strong className="text-foreground">{pagination.totalPages}</strong>
          </span>
          <Button
            variant="outline"
            size="sm"
            className="rounded-xl"
            disabled={page >= pagination.totalPages || itemsQuery.isFetching}
            onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
          >
            Next
          </Button>
        </div>
      )}
    </div>
  )
}
