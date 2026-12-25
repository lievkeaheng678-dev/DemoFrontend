import { useState } from "react"
import { PackageIcon } from "lucide-react"
import { cn } from "cn"
import type { Item } from "@/types/item"
import {
  getItemImageCandidates,
  getItemMonogram,
  getItemStock,
  getStudioSurface,
} from "@/utils/format"

interface ProductVisualProps {
  item: Item
  className?: string
  imageClassName?: string
  size?: "sm" | "md" | "lg"
  showStockOverlay?: boolean
}

function ProductImageFallback({
  candidates,
  alt,
  isOutOfStock,
  imageClassName,
  fallback,
}: {
  candidates: string[]
  alt: string
  isOutOfStock: boolean
  imageClassName?: string
  fallback: React.ReactNode
}) {
  const [candidateIndex, setCandidateIndex] = useState(0)
  const activeSrc = candidates[candidateIndex]

  if (!activeSrc) {
    return <>{fallback}</>
  }

  return (
    <img
      src={activeSrc}
      alt={alt}
      loading="lazy"
      onError={() => setCandidateIndex((idx) => idx + 1)}
      className={cn(
        "h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105",
        isOutOfStock && "opacity-60 grayscale",
        imageClassName
      )}
    />
  )
}

export function ProductVisual({
  item,
  className,
  imageClassName,
  size = "md",
  showStockOverlay = true,
}: ProductVisualProps) {
  const candidates = getItemImageCandidates(item)
  const stock = getItemStock(item)
  const isOutOfStock = stock <= 0
  const candidateKey = `${String(item.ItemId)}|${candidates.join("|")}`

  const monogramFallback = (
    <div
      className={cn(
        "flex h-full w-full flex-col items-center justify-center p-4 text-center transition-transform duration-500 ease-out group-hover:scale-105",
        isOutOfStock && "opacity-55"
      )}
    >
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_25%_20%,rgba(255,255,255,0.55),transparent_60%)] dark:bg-[radial-gradient(circle_at_25%_20%,rgba(255,255,255,0.08),transparent_60%)]" />
      <div
        className={cn(
          "relative flex items-center justify-center rounded-2xl border border-foreground/10 bg-background/70 font-semibold tracking-tight text-foreground/80 shadow-xs backdrop-blur-xs",
          size === "sm" && "size-10 rounded-xl text-xs",
          size === "md" && "size-16 text-xl",
          size === "lg" && "size-28 rounded-3xl text-4xl"
        )}
      >
        {getItemMonogram(item.ItemName)}
      </div>
      {size === "lg" && (
        <div className="relative mt-4 inline-flex items-center gap-1.5 rounded-full border border-foreground/10 bg-background/60 px-3 py-1 text-xs font-medium text-muted-foreground backdrop-blur-xs">
          <PackageIcon className="size-3.5" />
          Item #{String(item.ItemId)}
        </div>
      )}
    </div>
  )

  return (
    <div
      className={cn(
        "relative overflow-hidden bg-gradient-to-br",
        getStudioSurface(item.ItemId),
        className
      )}
    >
      <ProductImageFallback
        key={candidateKey}
        candidates={candidates}
        alt={item.ItemName}
        isOutOfStock={isOutOfStock}
        imageClassName={imageClassName}
        fallback={monogramFallback}
      />

      {showStockOverlay && isOutOfStock && (
        <div className="absolute inset-0 flex items-center justify-center bg-background/35 backdrop-blur-[1px]">
          <span className="rounded-full border border-destructive/30 bg-background/90 px-3 py-1 text-xs font-semibold text-destructive shadow-xs">
            Out of Stock
          </span>
        </div>
      )}
    </div>
  )
}
