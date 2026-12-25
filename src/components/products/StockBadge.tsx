import { Badge } from "@/components/ui/badge"
import { cn } from "cn"
import { LOW_STOCK_THRESHOLD } from "@/utils/format"

interface StockBadgeProps {
  quantity: number
  showCount?: boolean
  className?: string
}

export function StockBadge({
  quantity,
  showCount = true,
  className,
}: StockBadgeProps) {
  if (quantity <= 0) {
    return (
      <Badge variant="destructive" className={cn("font-medium", className)}>
        Out of stock
      </Badge>
    )
  }

  if (quantity <= LOW_STOCK_THRESHOLD) {
    return (
      <Badge
        variant="secondary"
        className={cn(
          "border-amber-500/25 bg-amber-500/10 font-medium text-amber-700 dark:text-amber-300",
          className
        )}
      >
        {showCount ? `Low stock · ${quantity}` : "Low stock"}
      </Badge>
    )
  }

  return (
    <Badge
      variant="secondary"
      className={cn(
        "border-emerald-500/25 bg-emerald-500/10 font-medium text-emerald-700 dark:text-emerald-300",
        className
      )}
    >
      {showCount ? `In stock · ${quantity}` : "In stock"}
    </Badge>
  )
}
