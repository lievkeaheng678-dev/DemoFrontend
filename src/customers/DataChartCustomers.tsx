import { useMemo } from "react"
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts"
import { RefreshCwIcon } from "lucide-react"
import { PageHeader } from "@/components/shared/PageHeader"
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
import { useCustomer } from "@/hooks/useCustomer"
import { getErrorMessage } from "@/services/lib/axios"

const chartConfig = {
  count: { label: "Customers", color: "var(--chart-1)" },
} satisfies ChartConfig

export default function DataChartCustomers() {
  const query = useCustomer("", 1, 100)
  const rawCustomers = query.data?.data
  const totalFromServer = query.data?.pagination?.total

  const stats = useMemo(() => {
    const customers = rawCustomers ?? []
    const unique = Array.from(
      new Map(
        customers.map((c) => [
          (c.Email || `${c.CustomerId}`).toLowerCase(),
          c,
        ])
      ).values()
    )

    const byCity: Record<string, number> = {}
    unique.forEach((c) => {
      const key = c.Address?.trim() || "Unspecified"
      byCity[key] = (byCity[key] || 0) + 1
    })

    const chartData = Object.entries(byCity)
      .map(([city, count]) => ({ city, count }))
      .sort((a, b) => b.count - a.count)

    const latest = [...unique]
      .sort((a, b) => Number(b.CustomerId) - Number(a.CustomerId))
      .slice(0, 5)

    return {
      total: totalFromServer ?? unique.length,
      uniqueLoaded: unique.length,
      companies: new Set(unique.map((c) => c.CompanyName).filter(Boolean)).size,
      topCity: chartData[0]?.city ?? "—",
      chartData,
      latest,
    }
  }, [rawCustomers, totalFromServer])

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Customer Insights"
        description="Distribution and recent activity from /api/v1/customers."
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
              {getErrorMessage(query.error, "Could not load customer analytics.")}
            </p>
            <Button variant="outline" size="sm" onClick={() => query.refetch()}>
              Try again
            </Button>
          </CardContent>
        </Card>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <StatCard
              title="Total customers"
              value={stats.total}
              note="From server pagination"
              loading={query.isLoading}
            />
            <StatCard
              title="Unique companies"
              value={stats.companies}
              note={`Across ${stats.uniqueLoaded} loaded records`}
              loading={query.isLoading}
            />
            <StatCard
              title="Top location"
              value={stats.topCity}
              note="Highest customer count"
              loading={query.isLoading}
            />
          </div>

          <div className="grid gap-4 lg:grid-cols-5">
            <Card className="lg:col-span-3">
              <CardHeader>
                <CardTitle>Customers by location</CardTitle>
                <CardDescription>Breakdown based on customer address</CardDescription>
              </CardHeader>
              <CardContent>
                {query.isLoading ? (
                  <Skeleton className="h-[280px] w-full" />
                ) : stats.chartData.length === 0 ? (
                  <div className="flex h-[280px] items-center justify-center text-sm text-muted-foreground">
                    No customer data available yet.
                  </div>
                ) : (
                  <ChartContainer config={chartConfig} className="h-[280px] w-full">
                    <BarChart data={stats.chartData}>
                      <CartesianGrid vertical={false} />
                      <XAxis dataKey="city" tickLine={false} axisLine={false} tickMargin={8} />
                      <YAxis allowDecimals={false} tickLine={false} axisLine={false} width={32} />
                      <ChartTooltip content={<ChartTooltipContent />} />
                      <Bar dataKey="count" fill="var(--color-count)" radius={6} />
                    </BarChart>
                  </ChartContainer>
                )}
              </CardContent>
            </Card>

            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>Newest customers</CardTitle>
                <CardDescription>Latest 5 loaded records</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-3">
                {query.isLoading ? (
                  Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-12 w-full" />)
                ) : stats.latest.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No customers yet.</p>
                ) : (
                  stats.latest.map((c) => (
                    <div
                      key={String(c.CustomerId)}
                      className="flex items-center justify-between gap-3 rounded-lg border bg-muted/30 px-3 py-2"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium">{c.CustomerName}</p>
                        <p className="truncate text-xs text-muted-foreground">{c.CompanyName}</p>
                      </div>
                      <span className="shrink-0 text-xs text-muted-foreground">{c.Address}</span>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          </div>
        </>
      )}
    </div>
  )
}

function StatCard({
  title,
  value,
  note,
  loading,
}: {
  title: string
  value: string | number
  note: string
  loading: boolean
}) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardDescription className="text-xs font-medium uppercase tracking-wide">
          {title}
        </CardDescription>
        {loading ? (
          <Skeleton className="h-9 w-24" />
        ) : (
          <CardTitle className="truncate text-3xl font-semibold tabular-nums">
            {value}
          </CardTitle>
        )}
      </CardHeader>
      <CardContent>
        <p className="text-xs text-muted-foreground">{note}</p>
      </CardContent>
    </Card>
  )
}
