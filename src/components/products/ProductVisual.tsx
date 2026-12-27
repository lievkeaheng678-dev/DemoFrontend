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
        "bg-paper-grid relative flex h-full w-full flex-col items-center justify-center p-4 text-center transition-transform duration-500 ease-out group-hover:scale-105",
        isOutOfStock && "opacity-55"
      )}
    >
      <div
        className={cn(
          "relative flex items-center justify-center rounded-xl border border-foreground/15 bg-card font-bold tracking-tight text-foreground shadow-[2px_2px_0px_0px_var(--foreground)]",
          size === "sm" && "size-10 rounded-lg text-xs shadow-none",
          size === "md" && "size-16 text-xl",
          size === "lg" && "size-28 rounded-2xl text-4xl shadow-[4px_4px_0px_0px_var(--foreground)]"
        )}
      >
        {getItemMonogram(item.ItemName)}
      </div>
      {size !== "sm" && (
        <div className="relative mt-3 inline-flex items-center gap-1.5 rounded-md border border-foreground/12 bg-card/90 px-2.5 py-0.5 font-mono text-[10px] font-semibold tracking-wider text-muted-foreground uppercase">
          <PackageIcon className="size-3 text-primary" />
          SKU #{String(item.ItemId)}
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
