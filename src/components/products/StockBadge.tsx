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
      <Badge
        variant="secondary"
        className={cn(
          "border-red-500/20 bg-muted font-medium text-red-700/80 dark:text-red-300/80",
          className
        )}
      >
        Out of stock
      </Badge>
    )
  }

  if (quantity <= LOW_STOCK_THRESHOLD) {
    return (
      <Badge
        variant="secondary"
        className={cn(
          "border-amber-600/30 bg-amber-500/15 font-medium text-amber-800 dark:text-amber-300",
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
        "border-emerald-600/25 bg-emerald-500/10 font-medium text-emerald-800 dark:text-emerald-300",
        className
      )}
    >
      {showCount ? `In stock · ${quantity}` : "In stock"}
    </Badge>
  )
}
