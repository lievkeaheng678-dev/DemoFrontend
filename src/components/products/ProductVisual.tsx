import { useState } from "react"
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

function StudioProductArtwork({
  itemName,
  size,
}: {
  itemName: string
  size: "sm" | "md" | "lg"
}) {
  const lower = itemName.toLowerCase()
  const iconScale =
    size === "sm" ? "size-10" : size === "lg" ? "size-40" : "size-28"

  // AirPods / Earbuds
  if (lower.includes("airpod") || lower.includes("earbud") || lower.includes("pod")) {
    return (
      <svg viewBox="0 0 160 120" fill="none" className={iconScale} aria-hidden="true">
        {/* Charging case */}
        <rect x="44" y="24" width="72" height="76" rx="22" className="fill-card stroke-foreground" strokeWidth="2.5" />
        <path d="M44 50H116" className="stroke-foreground/30" strokeWidth="2" />
        <rect x="70" y="45" width="20" height="4" rx="2" className="fill-foreground/40" />
        {/* Status LED */}
        <circle cx="80" cy="64" r="3" className="fill-primary" />
        {/* Left & right stems peeking inside */}
        <path d="M62 24C62 15 69 12 74 16V24" className="stroke-foreground" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M98 24C98 15 91 12 86 16V24" className="stroke-foreground" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
    )
  }

  // Headphones
  if (lower.includes("headphone") || lower.includes("headset")) {
    return (
      <svg viewBox="0 0 160 120" fill="none" className={iconScale} aria-hidden="true">
        <path d="M42 66V56C42 34 59 18 80 18C101 18 118 34 118 56V66" className="stroke-foreground" strokeWidth="3.5" strokeLinecap="round" />
        <rect x="34" y="60" width="18" height="34" rx="9" className="fill-card stroke-foreground" strokeWidth="2.5" />
        <rect x="108" y="60" width="18" height="34" rx="9" className="fill-card stroke-foreground" strokeWidth="2.5" />
        <circle cx="43" cy="77" r="3.5" className="fill-primary" />
        <circle cx="117" cy="77" r="3.5" className="fill-primary" />
      </svg>
    )
  }

  // Watch
  if (lower.includes("watch")) {
    return (
      <svg viewBox="0 0 160 120" fill="none" className={iconScale} aria-hidden="true">
        <rect x="64" y="12" width="32" height="22" rx="4" className="fill-secondary stroke-foreground" strokeWidth="2.2" />
        <rect x="64" y="86" width="32" height="22" rx="4" className="fill-secondary stroke-foreground" strokeWidth="2.2" />
        <rect x="52" y="30" width="56" height="60" rx="16" className="fill-card stroke-foreground" strokeWidth="2.5" />
        <circle cx="80" cy="60" r="18" className="stroke-foreground/20" strokeWidth="1.5" />
        <path d="M80 48V60L89 65" className="stroke-primary" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    )
  }

  // Keyboard
  if (lower.includes("keyboard")) {
    return (
      <svg viewBox="0 0 160 120" fill="none" className={iconScale} aria-hidden="true">
        <rect x="20" y="34" width="120" height="52" rx="10" className="fill-card stroke-foreground" strokeWidth="2.5" />
        <rect x="30" y="44" width="14" height="10" rx="2" className="fill-secondary stroke-foreground/40" strokeWidth="1.5" />
        <rect x="48" y="44" width="14" height="10" rx="2" className="fill-secondary stroke-foreground/40" strokeWidth="1.5" />
        <rect x="66" y="44" width="14" height="10" rx="2" className="fill-secondary stroke-foreground/40" strokeWidth="1.5" />
        <rect x="84" y="44" width="14" height="10" rx="2" className="fill-secondary stroke-foreground/40" strokeWidth="1.5" />
        <rect x="102" y="44" width="28" height="10" rx="2" className="fill-primary" />
        <rect x="30" y="62" width="18" height="10" rx="2" className="fill-secondary stroke-foreground/40" strokeWidth="1.5" />
        <rect x="52" y="62" width="52" height="10" rx="2" className="fill-secondary stroke-foreground/40" strokeWidth="1.5" />
        <rect x="108" y="62" width="22" height="10" rx="2" className="fill-secondary stroke-foreground/40" strokeWidth="1.5" />
      </svg>
    )
  }

  // Mouse
  if (lower.includes("mouse")) {
    return (
      <svg viewBox="0 0 160 120" fill="none" className={iconScale} aria-hidden="true">
        <rect x="54" y="18" width="52" height="84" rx="26" className="fill-card stroke-foreground" strokeWidth="2.5" />
        <path d="M54 50H106" className="stroke-foreground/20" strokeWidth="1.5" />
        <rect x="76" y="30" width="8" height="14" rx="4" className="fill-primary" />
      </svg>
    )
  }

  // Laptop / Monitor
  if (lower.includes("laptop") || lower.includes("macbook") || lower.includes("computer")) {
    return (
      <svg viewBox="0 0 160 120" fill="none" className={iconScale} aria-hidden="true">
        <rect x="30" y="22" width="100" height="64" rx="6" className="fill-card stroke-foreground" strokeWidth="2.5" />
        <rect x="38" y="30" width="84" height="48" rx="2" className="fill-secondary" />
        <circle cx="80" cy="54" r="7" className="fill-primary/85" />
        <path d="M18 90H142L134 98H26L18 90Z" className="fill-card stroke-foreground" strokeWidth="2.5" strokeLinejoin="round" />
      </svg>
    )
  }

  // Phone
  if (lower.includes("phone") || lower.includes("iphone") || lower.includes("mobile")) {
    return (
      <svg viewBox="0 0 160 120" fill="none" className={iconScale} aria-hidden="true">
        <rect x="54" y="14" width="52" height="92" rx="10" className="fill-card stroke-foreground" strokeWidth="2.5" />
        <rect x="60" y="22" width="40" height="72" rx="4" className="fill-secondary" />
        <rect x="72" y="17" width="16" height="3" rx="1.5" className="fill-foreground/60" />
        <circle cx="80" cy="58" r="8" className="fill-primary/85" />
      </svg>
    )
  }

  // Coffee / Mug / Tumbler
  if (lower.includes("coffee") || lower.includes("mug") || lower.includes("cup") || lower.includes("tumbler")) {
    return (
      <svg viewBox="0 0 160 120" fill="none" className={iconScale} aria-hidden="true">
        <path d="M46 34H106V80C106 91 97 100 86 100H66C55 100 46 91 46 80V34Z" className="fill-card stroke-foreground" strokeWidth="2.5" />
        <path d="M106 44H116C122 44 126 48 126 54V64C126 70 122 74 116 74H106" className="stroke-foreground" strokeWidth="2.5" />
        <rect x="46" y="48" width="60" height="14" className="fill-primary/85" />
      </svg>
    )
  }

  // Default refined studio parcel/item silhouette with crisp initials stamp
  return (
    <div className="flex flex-col items-center gap-2">
      <div
        className={cn(
          "flex items-center justify-center rounded-xl border border-foreground/20 bg-card font-bold tracking-tight text-foreground shadow-[2px_2px_0px_0px_var(--foreground)]",
          size === "sm" && "size-10 rounded-lg text-xs shadow-none",
          size === "md" && "size-16 text-xl",
          size === "lg" && "size-24 rounded-2xl text-3xl shadow-[3px_3px_0px_0px_var(--foreground)]"
        )}
      >
        {getItemMonogram(itemName)}
      </div>
    </div>
  )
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

  const studioFallback = (
    <div
      className={cn(
        "bg-paper-grid relative flex h-full w-full flex-col items-center justify-center p-4 text-center transition-transform duration-500 ease-out group-hover:scale-105",
        isOutOfStock && "opacity-55"
      )}
    >
      <StudioProductArtwork itemName={item.ItemName} size={size} />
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
        fallback={studioFallback}
      />

      {showStockOverlay && isOutOfStock && (
        <div className="absolute inset-0 flex items-center justify-center bg-background/45 backdrop-blur-[1px]">
          <span className="rounded-md border border-foreground/20 bg-card px-3 py-1 text-xs font-semibold text-muted-foreground shadow-xs">
            Out of Stock
          </span>
        </div>
      )}
    </div>
  )
}
