import { Link } from "react-router-dom"
import {
  ArrowRightIcon,
  CalendarIcon,
  InfoIcon,
  ReceiptTextIcon,
  ShoppingBagIcon,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import {
  OrderStatusBadge,
  PAYMENT_METHOD_LABELS,
  PaymentStatusBadge,
} from "@/components/orders/OrderStatusBadge"
import { useOrders } from "@/hooks/useOrders"
import { formatCurrency, formatDate } from "@/utils/format"

export default function OrderHistoryPage() {
  const ordersQuery = useOrders()
  const orders = ordersQuery.data ?? []

  return (
    <div className="mx-auto w-full max-w-[1140px] px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-primary">
            Purchases
          </p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight">Order History</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Review previous orders, payment status, and itemized receipts.
          </p>
        </div>
        <Button className="self-start rounded-xl sm:self-auto" render={<Link to="/pos" />}>
          <ShoppingBagIcon className="size-4" />
          Place New Order
        </Button>
      </div>

      <div className="mb-6 flex items-start gap-2.5 rounded-xl border border-amber-500/25 bg-amber-500/8 px-4 py-3 text-xs text-amber-800 dark:text-amber-300">
        <InfoIcon className="mt-0.5 size-4 shrink-0" />
        <span>
          Showing orders placed in this browser session. Connect your backend Sales/Orders
          API in <code className="font-mono">src/services/order.service.ts</code> to sync
          order history across accounts and devices.
        </span>
      </div>

      {ordersQuery.isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, idx) => (
            <Skeleton key={idx} className="h-28 w-full rounded-2xl" />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <div className="flex flex-col items-center gap-4 rounded-2xl border border-dashed bg-muted/20 px-6 py-20 text-center">
          <div className="flex size-16 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
            <ReceiptTextIcon className="size-8" />
          </div>
          <div className="space-y-1">
            <h2 className="text-lg font-semibold">No orders placed yet</h2>
            <p className="max-w-sm text-sm text-muted-foreground">
              Browse available products and complete checkout on the POS ordering page to
              see your orders here.
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-2">
            <Button render={<Link to="/shop" />}>Browse Products</Button>
            <Button variant="outline" render={<Link to="/pos" />}>
              Open POS Terminal
            </Button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const totalUnits = order.items.reduce((sum, item) => sum + item.quantity, 0)
            return (
              <Link
                key={order.orderId}
                to={`/orders/${order.orderId}`}
                className="group block"
              >
                <Card className="rounded-2xl transition-all hover:border-primary/40 hover:shadow-md">
                  <CardContent className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center">
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-base font-bold text-foreground">
                          {order.orderNumber}
                        </span>
                        <OrderStatusBadge status={order.orderStatus} />
                        <PaymentStatusBadge status={order.paymentStatus} />
                      </div>
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                        <span className="inline-flex items-center gap-1">
                          <CalendarIcon className="size-3.5" />
                          {formatDate(order.createdAt)}
                        </span>
                        <span>{order.customer.name}</span>
                        <span>
                          {totalUnits} {totalUnits === 1 ? "unit" : "units"}
                        </span>
                        <span>{PAYMENT_METHOD_LABELS[order.paymentMethod]}</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-4 sm:justify-end">
                      <div className="text-left sm:text-right">
                        <p className="text-[11px] uppercase tracking-wide text-muted-foreground">
                          Total
                        </p>
                        <p className="text-xl font-bold tabular-nums text-foreground">
                          {formatCurrency(order.total)}
                        </p>
                      </div>
                      <div className="flex size-9 items-center justify-center rounded-xl bg-muted text-muted-foreground transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                        <ArrowRightIcon className="size-4" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}
