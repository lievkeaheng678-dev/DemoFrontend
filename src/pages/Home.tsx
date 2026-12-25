import { Link } from "react-router-dom"
import {
  ArrowRightIcon,
  BarChart3Icon,
  PackageIcon,
  ShieldCheckIcon,
  UserCheckIcon,
  UsersIcon,
} from "lucide-react"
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
import { Skeleton } from "@/components/ui/skeleton"
import { useCustomer } from "@/hooks/useCustomer"
import { useEmployee } from "@/hooks/useEmployee"
import { useItems } from "@/hooks/useItem"
import { useUser } from "@/hooks/useUser"

export default function Home() {
  const customersQuery = useCustomer("", 1, 5)
  const employeesQuery = useEmployee("", 1, 5)
  const itemsQuery = useItems("", 1, 5)
  const usersQuery = useUser("", 1, 5)

  const metrics = [
    {
      label: "Customers",
      value: customersQuery.data?.pagination?.total,
      isLoading: customersQuery.isLoading,
      isError: customersQuery.isError,
      href: "/admin/customers",
      icon: UsersIcon,
    },
    {
      label: "Employees",
      value: employeesQuery.data?.pagination?.total,
      isLoading: employeesQuery.isLoading,
      isError: employeesQuery.isError,
      href: "/admin/employees",
      icon: UserCheckIcon,
    },
    {
      label: "Items",
      value: itemsQuery.data?.pagination?.total,
      isLoading: itemsQuery.isLoading,
      isError: itemsQuery.isError,
      href: "/admin/items",
      icon: PackageIcon,
    },
    {
      label: "Users",
      value: usersQuery.data?.pagination?.total,
      isLoading: usersQuery.isLoading,
      isError: usersQuery.isError,
      href: "/admin/users",
      icon: ShieldCheckIcon,
    },
  ]

  const recentCustomers = customersQuery.data?.data ?? []
  const recentItems = itemsQuery.data?.data ?? []

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Overview"
        description="Live snapshot across your connected backend resources."
        actions={
          <Button variant="outline" render={<Link to="/admin/customersChart" />}>
            <BarChart3Icon className="size-4" />
            View Insights
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {metrics.map((metric) => {
          const Icon = metric.icon
          return (
            <Link key={metric.label} to={metric.href} className="group block">
              <Card className="h-full transition-colors group-hover:border-primary/40">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardDescription className="text-xs font-medium uppercase tracking-wide">
                    {metric.label}
                  </CardDescription>
                  <div className="flex size-8 items-center justify-center rounded-lg bg-muted text-muted-foreground transition-colors group-hover:bg-primary/10 group-hover:text-primary">
                    <Icon className="size-4" />
                  </div>
                </CardHeader>
                <CardContent className="space-y-1">
                  {metric.isLoading ? (
                    <Skeleton className="h-8 w-20" />
                  ) : metric.isError ? (
                    <p className="text-sm font-medium text-destructive">Unavailable</p>
                  ) : (
                    <p className="text-3xl font-semibold tracking-tight tabular-nums">
                      {metric.value ?? 0}
                    </p>
                  )}
                  <p className="inline-flex items-center gap-1 text-xs text-muted-foreground group-hover:text-primary">
                    Open {metric.label.toLowerCase()}
                    <ArrowRightIcon className="size-3" />
                  </p>
                </CardContent>
              </Card>
            </Link>
          )
        })}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Recent Customers</CardTitle>
              <CardDescription>First page from /api/v1/customers</CardDescription>
            </div>
            <Button variant="ghost" size="sm" render={<Link to="/admin/customers" />}>
              View all
              <ArrowRightIcon className="size-3.5" />
            </Button>
          </CardHeader>
          <CardContent className="space-y-3">
            {customersQuery.isLoading ? (
              Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-10 w-full" />)
            ) : customersQuery.isError ? (
              <p className="text-sm text-destructive">Unable to load customers.</p>
            ) : recentCustomers.length === 0 ? (
              <p className="text-sm text-muted-foreground">No customers available yet.</p>
            ) : (
              recentCustomers.map((c) => (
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

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Inventory Snapshot</CardTitle>
              <CardDescription>First page from /api/v1/items</CardDescription>
            </div>
            <Button variant="ghost" size="sm" render={<Link to="/admin/items" />}>
              View all
              <ArrowRightIcon className="size-3.5" />
            </Button>
          </CardHeader>
          <CardContent className="space-y-3">
            {itemsQuery.isLoading ? (
              Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-10 w-full" />)
            ) : itemsQuery.isError ? (
              <p className="text-sm text-destructive">Unable to load items.</p>
            ) : recentItems.length === 0 ? (
              <p className="text-sm text-muted-foreground">No items available yet.</p>
            ) : (
              recentItems.map((item) => {
                const qty = Number(item.Quantity)
                return (
                  <div
                    key={String(item.ItemId)}
                    className="flex items-center justify-between gap-3 rounded-lg border bg-muted/30 px-3 py-2"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">{item.ItemName}</p>
                      <p className="truncate text-xs text-muted-foreground">
                        {item.Description || "No description"}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      {qty === 0 ? (
                        <Badge variant="destructive">Out</Badge>
                      ) : qty <= 20 ? (
                        <Badge variant="secondary">Low</Badge>
                      ) : null}
                      <span className="text-sm font-medium tabular-nums">
                        ${Number(item.SalePrice || 0).toFixed(2)}
                      </span>
                    </div>
                  </div>
                )
              })
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
