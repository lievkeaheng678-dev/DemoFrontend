import { useMemo } from "react"
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts"
import { RefreshCwIcon } from "lucide-react"
import { PageHeader } from "@/components/shared/PageHeader"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"
import { Skeleton } from "@/components/ui/skeleton"
import { useItems } from "@/hooks/useItem"
import { getErrorMessage } from "@/services/lib/axios"

const LOW_STOCK = 20

const money = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
})

const chartConfig = {
  quantity: { label: "Quantity", color: "var(--chart-2)" },
} satisfies ChartConfig

export default function DataChartItems() {
  const query = useItems("", 1, 100)
  const rawItems = query.data?.data
  const totalFromServer = query.data?.pagination?.total

  const stats = useMemo(() => {
    const items = rawItems ?? []
    const totalUnits = items.reduce((sum, item) => sum + Number(item.Quantity || 0), 0)
    const inventoryValue = items.reduce(
      (sum, item) => sum + Number(item.Quantity || 0) * Number(item.SalePrice || 0),
      0
    )
    const lowStockItems = items.filter((item) => Number(item.Quantity || 0) <= LOW_STOCK)
    const chartData = [...items]
      .sort((a, b) => Number(b.Quantity || 0) - Number(a.Quantity || 0))
      .slice(0, 10)
      .map((item) => ({
        name: item.ItemName,
        quantity: Number(item.Quantity || 0),
      }))

    return {
      totalItems: totalFromServer ?? items.length,
      loadedCount: items.length,
      totalUnits,
      inventoryValue,
      lowStockItems,
      chartData,
    }
  }, [rawItems, totalFromServer])

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Item Inventory View"
        description="Stock levels and inventory value from /api/v1/items."
        actions={
          <Button
            variant="outline"
            size="sm"
            onClick={() => query.refetch()}
            disabled={query.isFetching}
          >
            <RefreshCwIcon className={`size-3.5 ${query.isFetching ? "animate-spin" : ""}`} />
            Refresh
          </Button>
        }
      />

      {query.isError ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-3 py-10 text-center">
            <p className="text-sm font-medium text-destructive">
              {getErrorMessage(query.error, "Could not load item inventory.")}
            </p>
            <Button variant="outline" size="sm" onClick={() => query.refetch()}>
              Try again
            </Button>
          </CardContent>
        </Card>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <Card>
              <CardHeader className="pb-2">
                <CardDescription className="text-xs font-medium uppercase tracking-wide">
                  Total items
                </CardDescription>
                {query.isLoading ? (
                  <Skeleton className="h-9 w-20" />
                ) : (
                  <CardTitle className="text-3xl font-semibold tabular-nums">
                    {stats.totalItems}
                  </CardTitle>
                )}
              </CardHeader>
              <CardContent>
                <p className="text-xs text-muted-foreground">From server pagination</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardDescription className="text-xs font-medium uppercase tracking-wide">
                  Total units in stock
                </CardDescription>
                {query.isLoading ? (
                  <Skeleton className="h-9 w-24" />
                ) : (
                  <CardTitle className="text-3xl font-semibold tabular-nums">
                    {stats.totalUnits.toLocaleString()}
                  </CardTitle>
                )}
              </CardHeader>
              <CardContent>
                <p className="text-xs text-muted-foreground">
                  Across {stats.loadedCount} loaded records
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardDescription className="text-xs font-medium uppercase tracking-wide">
                  Estimated stock value
                </CardDescription>
                {query.isLoading ? (
                  <Skeleton className="h-9 w-28" />
                ) : (
                  <CardTitle className="text-3xl font-semibold tabular-nums">
                    {money.format(stats.inventoryValue)}
                  </CardTitle>
                )}
              </CardHeader>
              <CardContent>
                <p className="text-xs text-muted-foreground">Quantity × Sale price</p>
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-4 lg:grid-cols-5">
            <Card className="lg:col-span-3">
              <CardHeader>
                <CardTitle>Top items by stock</CardTitle>
                <CardDescription>Highest quantity items currently loaded</CardDescription>
              </CardHeader>
              <CardContent>
                {query.isLoading ? (
                  <Skeleton className="h-[280px] w-full" />
                ) : stats.chartData.length === 0 ? (
                  <div className="flex h-[280px] items-center justify-center text-sm text-muted-foreground">
                    No item data available yet.
                  </div>
                ) : (
                  <ChartContainer config={chartConfig} className="h-[280px] w-full">
                    <BarChart data={stats.chartData}>
                      <CartesianGrid vertical={false} />
                      <XAxis dataKey="name" tickLine={false} axisLine={false} tickMargin={8} />
                      <YAxis allowDecimals={false} tickLine={false} axisLine={false} width={36} />
                      <ChartTooltip content={<ChartTooltipContent />} />
                      <Bar dataKey="quantity" fill="var(--color-quantity)" radius={6} />
                    </BarChart>
                  </ChartContainer>
                )}
              </CardContent>
            </Card>

            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>Low &amp; out of stock</CardTitle>
                <CardDescription>Items with quantity ≤ {LOW_STOCK}</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-3">
                {query.isLoading ? (
                  Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-12 w-full" />)
                ) : stats.lowStockItems.length === 0 ? (
                  <p className="text-sm text-muted-foreground">All loaded items are well stocked.</p>
                ) : (
                  stats.lowStockItems.slice(0, 6).map((item) => {
                    const qty = Number(item.Quantity || 0)
                    return (
                      <div
                        key={String(item.ItemId)}
                        className="flex items-center justify-between gap-3 rounded-lg border bg-muted/30 px-3 py-2"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium">{item.ItemName}</p>
                          <p className="truncate text-xs text-muted-foreground">
                            {money.format(Number(item.SalePrice || 0))}
                          </p>
                        </div>
                        <Badge variant={qty === 0 ? "destructive" : "secondary"}>
                          {qty === 0 ? "Out" : `${qty} left`}
                        </Badge>
                      </div>
                    )
                  })
                )}
              </CardContent>
            </Card>
          </div>
        </>
      )}
    </div>
  )
}
