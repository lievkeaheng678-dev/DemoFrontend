import { Badge } from "@/components/ui/badge"
import { cn } from "cn"
import type { OrderStatus, PaymentMethod, PaymentStatus } from "@/types/order"

const orderStatusStyles: Record<OrderStatus, { label: string; className: string }> = {
  confirmed: {
    label: "Confirmed",
    className: "border-blue-500/25 bg-blue-500/10 text-blue-700 dark:text-blue-300",
  },
  processing: {
    label: "Processing",
    className: "border-amber-500/25 bg-amber-500/10 text-amber-700 dark:text-amber-300",
  },
  completed: {
    label: "Completed",
    className: "border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  },
  cancelled: {
    label: "Cancelled",
    className: "border-destructive/30 bg-destructive/10 text-destructive",
  },
}

const paymentStatusStyles: Record<PaymentStatus, { label: string; className: string }> = {
  paid: {
    label: "Paid",
    className: "border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  },
  pending: {
    label: "Pending",
    className: "border-amber-500/25 bg-amber-500/10 text-amber-700 dark:text-amber-300",
  },
  refunded: {
    label: "Refunded",
    className: "border-muted-foreground/30 bg-muted text-muted-foreground",
  },
}

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  cash: "Cash",
  card: "Credit / Debit Card",
  qr: "QR Pay",
  bank_transfer: "Bank Transfer",
}

export function OrderStatusBadge({
  status,
  className,
}: {
  status: OrderStatus
  className?: string
}) {
  const style = orderStatusStyles[status]
  return (
    <Badge variant="secondary" className={cn("font-medium", style.className, className)}>
      {style.label}
    </Badge>
  )
}

export function PaymentStatusBadge({
  status,
  className,
}: {
  status: PaymentStatus
  className?: string
}) {
  const style = paymentStatusStyles[status]
  return (
    <Badge variant="secondary" className={cn("font-medium", style.className, className)}>
      {style.label}
    </Badge>
  )
}
