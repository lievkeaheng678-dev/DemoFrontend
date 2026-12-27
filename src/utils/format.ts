import type { Item } from "@/types/item"

const usdFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  year: "numeric",
  month: "short",
  day: "numeric",
  hour: "2-digit",
  minute: "2-digit",
})

export const LOW_STOCK_THRESHOLD = 4

export function getStorefrontDescription(item: Item): string {
  const raw = (item.Description ?? "").trim()
  const nameLower = item.ItemName.toLowerCase()
  const rawLower = raw.toLowerCase()

  const isPlaceholder =
    !raw ||
    rawLower.includes("assignment") ||
    rawLower.includes("project for") ||
    rawLower.includes("test") ||
    rawLower.includes("demo")

  if (!isPlaceholder) {
    return raw
  }

  if (nameLower.includes("airpod") || nameLower.includes("earbud")) {
    return "Active Noise Cancellation · USB-C Charging Case"
  }
  if (nameLower.includes("headphone") || nameLower.includes("headset")) {
    return "Studio Acoustic Drivers · All-Day Comfort"
  }
  if (nameLower.includes("watch")) {
    return "Precision Movement · Everyday Water Resistance"
  }
  if (nameLower.includes("keyboard")) {
    return "Tactile Mechanical Switches · Wireless & USB-C"
  }
  if (nameLower.includes("mouse")) {
    return "Ergonomic Contour · Precision Optical Sensor"
  }
  if (nameLower.includes("laptop") || nameLower.includes("macbook")) {
    return "All-Day Battery · Retina Display Performance"
  }
  if (nameLower.includes("phone") || nameLower.includes("iphone")) {
    return "Unlocked Dual-SIM · Fast USB-C Charging"
  }
  if (nameLower.includes("coffee") || nameLower.includes("mug") || nameLower.includes("tumbler")) {
    return "Double-Wall Insulated · Matte Ceramic Finish"
  }
  if (nameLower.includes("bag") || nameLower.includes("backpack")) {
    return "Weather-Resistant Canvas · Padded Sleeve"
  }

  return "Ready on the shelf for counter pickup or dispatch."
}

export function formatCurrency(value: number | string | undefined | null): string {
  const num = Number(value ?? 0)
  return usdFormatter.format(Number.isFinite(num) ? num : 0)
}

export function formatDate(isoString: string | undefined | null): string {
  if (!isoString) return "—"
  const date = new Date(isoString)
  if (Number.isNaN(date.getTime())) return isoString
  return dateFormatter.format(date)
}

export function getItemPrice(item: Item): number {
  const num = Number(item.SalePrice ?? 0)
  return Number.isFinite(num) ? Math.max(0, num) : 0
}

export function getItemStock(item: Item): number {
  const num = Number(item.Quantity ?? 0)
  return Number.isFinite(num) ? Math.max(0, Math.floor(num)) : 0
}

export function getItemCategory(item: Item): string | null {
  if (typeof item.category === "string" && item.category.trim()) {
    return item.category.trim()
  }
  if (item.category && typeof item.category === "object" && item.category.name) {
    return item.category.name.trim()
  }
  if (typeof item.Category === "string" && item.Category.trim()) {
    return item.Category.trim()
  }
  if (item.Category && typeof item.Category === "object" && item.Category.name) {
    return item.Category.name.trim()
  }
  if (typeof item.CategoryName === "string" && item.CategoryName.trim()) {
    return item.CategoryName.trim()
  }
  return null
}

const apiBaseUrl = (import.meta.env.VITE_API_URL ?? "").replace(/\/+$/, "")

function resolveItemImageUrl(rawUrl: string): string {
  const trimmed = rawUrl.trim()
  if (!trimmed) return ""
  if (
    /^(?:https?:)?\/\//i.test(trimmed) ||
    trimmed.startsWith("data:") ||
    trimmed.startsWith("blob:") ||
    trimmed.startsWith("/products/")
  ) {
    return trimmed
  }
  if (!apiBaseUrl) {
    return trimmed
  }
  const normalizedPath = trimmed.startsWith("/") ? trimmed : `/${trimmed}`
  return `${apiBaseUrl}${normalizedPath}`
}

export function getItemImages(item: Item): string[] {
  const urls: string[] = []
  const record = item as unknown as Record<string, unknown>

  for (const key of ["imageUrl", "ImageUrl", "image", "url"]) {
    const val = record[key]
    if (typeof val === "string" && val.trim()) {
      urls.push(resolveItemImageUrl(val))
    }
  }

  for (const listKey of ["images", "Images", "itemImages", "ItemImages"]) {
    const list = record[listKey]
    if (!Array.isArray(list)) continue
    for (const img of list) {
      if (typeof img === "string" && img.trim()) {
        urls.push(resolveItemImageUrl(img))
      } else if (img && typeof img === "object") {
        const imgRecord = img as Record<string, unknown>
        for (const field of ["imageUrl", "ImageUrl", "url", "path"]) {
          const val = imgRecord[field]
          if (typeof val === "string" && val.trim()) {
            urls.push(resolveItemImageUrl(val))
          }
        }
      }
    }
  }

  return Array.from(new Set(urls.filter(Boolean)))
}

const LOCAL_IMAGE_EXTENSIONS = ["jpg", "jpeg", "png", "webp"] as const

export function getLocalProductFallbackUrls(itemId: number | string): string[] {
  const safeId = encodeURIComponent(String(itemId).trim())
  if (!safeId) return []
  return LOCAL_IMAGE_EXTENSIONS.map((ext) => `/products/${safeId}.${ext}`)
}

export function getItemPrimaryImage(item: Item): string | null {
  const images = getItemImages(item)
  return images[0] ?? null
}

export function getItemImageCandidates(item: Item): string[] {
  const backendImages = getItemImages(item)
  const localFallbacks = getLocalProductFallbackUrls(item.ItemId)
  return Array.from(new Set([...backendImages, ...localFallbacks]))
}

export function getItemMonogram(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean)
  if (words.length >= 2) {
    return `${words[0][0]}${words[1][0]}`.toUpperCase()
  }
  return (words[0]?.slice(0, 2) ?? "IT").toUpperCase()
}

const STUDIO_SURFACES = [
  "from-[#F7F1E5] via-[#FBF7F0] to-[#EFE4D2] dark:from-[#26201B] dark:via-[#1E1A16] dark:to-[#2D221A]",
  "from-[#F4ECE0] via-[#FAF6EE] to-[#EDE0CC] dark:from-[#241E19] dark:via-[#1C1815] dark:to-[#2B2018]",
  "from-[#F8F3EA] via-[#FBF8F2] to-[#EEDEC9] dark:from-[#251F1A] dark:via-[#1D1916] dark:to-[#2E2219]",
  "from-[#F5EFE4] via-[#FBF7F0] to-[#EAE0D0] dark:from-[#221D19] dark:via-[#1B1714] dark:to-[#282019]",
]

export function getStudioSurface(id: number | string): string {
  const str = String(id)
  let hash = 0
  for (let i = 0; i < str.length; i++) {
    hash = (hash * 31 + str.charCodeAt(i)) >>> 0
  }
  return STUDIO_SURFACES[hash % STUDIO_SURFACES.length]
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
  }
  return name.slice(0, 2).toUpperCase() || "CU"
}
