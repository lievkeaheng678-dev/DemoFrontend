import { Link, useParams } from "react-router-dom"
import {
  ArrowLeftIcon,
  CalendarIcon,
  CheckCircle2Icon,
  CreditCardIcon,
  MailIcon,
  MapPinIcon,
  PhoneIcon,
  PrinterIcon,
  ReceiptTextIcon,
  ShoppingBagIcon,
  UserIcon,
} from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { Skeleton } from "@/components/ui/skeleton"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  OrderStatusBadge,
  PAYMENT_METHOD_LABELS,
  PaymentStatusBadge,
} from "@/components/orders/OrderStatusBadge"
import { useOrder } from "@/hooks/useOrders"
import { formatCurrency, formatDate } from "@/utils/format"

export default function OrderDetailsPage() {
  const { id } = useParams<{ id: string }>()
  const orderQuery = useOrder(id)
  const order = orderQuery.data

  if (orderQuery.isLoading) {
    return (
      <div className="mx-auto w-full max-w-[1040px] space-y-6 px-4 py-10 sm:px-6 lg:px-8">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-64 w-full rounded-2xl" />
        <Skeleton className="h-48 w-full rounded-2xl" />
      </div>
    )
  }

  if (!order) {
    return (
      <div className="mx-auto flex w-full max-w-[1040px] flex-col items-center gap-4 px-4 py-20 text-center sm:px-6">
        <div className="flex size-16 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
          <ReceiptTextIcon className="size-8" />
        </div>
        <h1 className="text-2xl font-bold tracking-tight">Order not found</h1>
        <p className="max-w-sm text-sm text-muted-foreground">
          We couldn&apos;t find an order matching <code className="font-mono">{id}</code>.
        </p>
        <div className="flex gap-2">
          <Button variant="outline" render={<Link to="/orders" />}>
            Order History
          </Button>
          <Button render={<Link to="/pos" />}>New Order</Button>
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto w-full max-w-[1040px] overflow-x-hidden px-4 py-8 pb-16 sm:px-6 lg:px-8 lg:py-12 lg:pb-20">
      {/* Top actions */}
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center print:hidden">
        <Link
          to="/orders"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeftIcon className="size-4" />
          Back to Order History
        </Link>
        <div className="grid grid-cols-1 gap-2 sm:flex sm:flex-wrap">
          <Button
            variant="outline"
            size="sm"
            className="w-full rounded-xl sm:w-auto"
            onClick={() => window.print()}
          >
            <PrinterIcon className="size-4" />
            Print Receipt
          </Button>
          <Button
            size="sm"
            className="w-full rounded-xl sm:w-auto"
            render={<Link to="/shop" />}
          >
            <ShoppingBagIcon className="size-4" />
            Continue Shopping
          </Button>
        </div>
      </div>

      {/* Confirmation Banner */}
      <div className="mb-6 min-w-0 rounded-2xl border border-emerald-500/25 bg-emerald-500/8 p-4 sm:p-5">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white">
              <CheckCircle2Icon className="size-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl font-bold tracking-tight sm:text-2xl">
                  Order {order.orderNumber}
                </h1>
                <OrderStatusBadge status={order.orderStatus} />
                <PaymentStatusBadge status={order.paymentStatus} />
              </div>
              <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground sm:text-sm">
                <CalendarIcon className="size-3.5" />
                Placed on {formatDate(order.createdAt)}
              </p>
            </div>
          </div>

          <div className="text-left sm:text-right">
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Final Total
            </p>
            <p className="text-2xl font-bold tracking-tight tabular-nums text-foreground">
              {formatCurrency(order.total)}
            </p>
          </div>
        </div>
      </div>

      

      {/* Details Grid */}
      <div className="grid min-w-0 gap-6 md:grid-cols-2">
        <Card className="min-w-0 rounded-2xl">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <UserIcon className="size-4 text-primary" />
              Customer Information
            </CardTitle>
            <CardDescription>Contact and delivery details for this order</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2.5 text-sm">
            <div className="flex min-w-0 items-center justify-between gap-2">
              <span className="min-w-0 break-words font-semibold text-foreground">
                {order.customer.name}
              </span>
              {order.customer.customerId && (
                <Badge variant="outline" className="font-mono text-[11px]">
                  ID #{String(order.customer.customerId)}
                </Badge>
              )}
            </div>
            {order.customer.companyName && (
              <p className="text-muted-foreground">{order.customer.companyName}</p>
            )}
            <div className="space-y-1.5 pt-1 text-muted-foreground">
              <p className="flex items-center gap-2">
                <PhoneIcon className="size-3.5 shrink-0" />
                <span>{order.customer.phone}</span>
              </p>
              <p className="flex items-center gap-2">
                <MailIcon className="size-3.5 shrink-0" />
                <span className="min-w-0 break-all">{order.customer.email}</span>
              </p>
              {order.customer.address && (
                <p className="flex items-start gap-2">
                  <MapPinIcon className="mt-0.5 size-3.5 shrink-0" />
                    <span className="min-w-0 break-words">{order.customer.address}</span>
                </p>
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="min-w-0 rounded-2xl">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <CreditCardIcon className="size-4 text-primary" />
              Payment &amp; Summary
            </CardTitle>
            <CardDescription>Transaction status and order notes</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Payment Method</span>
              <span className="font-medium">
                {PAYMENT_METHOD_LABELS[order.paymentMethod]}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Payment Status</span>
              <PaymentStatusBadge status={order.paymentStatus} />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Order Status</span>
              <OrderStatusBadge status={order.orderStatus} />
            </div>
            {order.notes && (
              <>
                <Separator />
                <div>
                  <p className="text-xs font-medium text-muted-foreground">Notes</p>
                  <p className="mt-1 text-sm text-foreground">{order.notes}</p>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Purchased Products */}
      <Card className="mt-6 min-w-0 overflow-hidden rounded-2xl">
        <CardHeader>
          <CardTitle className="text-base">Purchased Products</CardTitle>
          <CardDescription>
            {order.items.length} {order.items.length === 1 ? "line item" : "line items"} in
            this order
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y sm:hidden">
            {order.items.map((line) => (
              <div
                key={String(line.itemId)}
                className="grid gap-3 px-4 py-4 sm:px-6"
              >
                <div className="min-w-0">
                  <Link
                    to={`/products/${line.itemId}`}
                    className="block break-words font-medium text-foreground transition-colors hover:text-primary"
                  >
                    {line.itemName}
                  </Link>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    Item #{String(line.itemId)}
                  </p>
                </div>
                <div className="grid grid-cols-3 gap-2 text-sm">
                  <div>
                    <p className="text-xs text-muted-foreground">Unit Price</p>
                    <p className="mt-1 tabular-nums">{formatCurrency(line.unitPrice)}</p>
                  </div>
                  <div className="text-center">
                    <p className="text-xs text-muted-foreground">Qty</p>
                    <p className="mt-1 font-medium tabular-nums">{line.quantity}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-muted-foreground">Subtotal</p>
                    <p className="mt-1 font-semibold tabular-nums">
                      {formatCurrency(line.lineTotal)}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="hidden sm:block">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/40">
                  <TableHead className="pl-6">Product</TableHead>
                  <TableHead className="text-right">Unit Price</TableHead>
                  <TableHead className="text-center">Qty</TableHead>
                  <TableHead className="pr-6 text-right">Subtotal</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {order.items.map((line) => (
                  <TableRow key={String(line.itemId)}>
                    <TableCell className="pl-6">
                      <Link
                        to={`/products/${line.itemId}`}
                        className="font-medium text-foreground transition-colors hover:text-primary"
                      >
                        {line.itemName}
                      </Link>
                      <p className="text-xs text-muted-foreground">
                        Item #{String(line.itemId)}
                      </p>
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {formatCurrency(line.unitPrice)}
                    </TableCell>
                    <TableCell className="text-center font-medium tabular-nums">
                      {line.quantity}
                    </TableCell>
                    <TableCell className="pr-6 text-right font-semibold tabular-nums">
                      {formatCurrency(line.lineTotal)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          <div className="flex justify-end border-t bg-muted/20 p-4 sm:p-6">
            <div className="w-full max-w-xs space-y-2 text-sm">
              <div className="flex justify-between text-muted-foreground">
                <span>Subtotal</span>
                <span className="tabular-nums text-foreground">
                  {formatCurrency(order.subtotal)}
                </span>
              </div>
              {order.discountAmount > 0 && (
                <div className="flex justify-between text-emerald-600 dark:text-emerald-400">
                  <span>
                    Discount{" "}
                    {order.discountType === "percent" ? `(${order.discountValue}%)` : ""}
                  </span>
                  <span className="tabular-nums">
                    -{formatCurrency(order.discountAmount)}
                  </span>
                </div>
              )}
              <Separator />
              <div className="flex justify-between text-base font-bold">
                <span>Final Total</span>
                <span className="tabular-nums">{formatCurrency(order.total)}</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
