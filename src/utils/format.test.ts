
import { describe, expect, it } from "vitest"
import {
  formatCurrency,
  formatDate,
  getItemCategory,
  getItemMonogram,
  getItemPrice,
  getItemStock,
} from "@/utils/format"
import type { Item } from "@/types/item"

describe("formatCurrency", () => {
  it("formats a number as USD with 2 decimals", () => {
    expect(formatCurrency(12.5)).toBe("$12.50")
  })
  it("coerces strings", () => {
    expect(formatCurrency("42")).toBe("$42.00")
  })
  it("handles null/undefined/NaN as 0", () => {
    expect(formatCurrency(null)).toBe("$0.00")
    expect(formatCurrency(undefined)).toBe("$0.00")
    expect(formatCurrency(NaN)).toBe("$0.00")
  })
  it("clamps negative? no, formats negatives", () => {
    expect(formatCurrency(-5)).toBe("-$5.00")
  })
})

describe("formatDate", () => {
  it("formats a valid ISO string", () => {
    const out = formatDate("2026-01-05T10:30:00.000Z")
    expect(out).toContain("2026")
  })
  it("returns em dash for empty", () => {
    expect(formatDate(null)).toBe("—")
    expect(formatDate(undefined)).toBe("—")
    expect(formatDate("")).toBe("—")
  })
  it("returns raw string for invalid date", () => {
    expect(formatDate("not-a-date")).toBe("not-a-date")
  })
})

describe("getItemPrice", () => {
  it("reads SalePrice", () => {
    expect(getItemPrice({ SalePrice: 19.99 } as unknown as Item)).toBe(19.99)
  })
  it("clamps negatives to 0", () => {
    expect(getItemPrice({ SalePrice: -5 } as unknown as Item)).toBe(0)
  })
  it("returns 0 for missing/invalid", () => {
    expect(getItemPrice({} as unknown as Item)).toBe(0)
    expect(getItemPrice({ SalePrice: "abc" } as unknown as Item)).toBe(0)
  })
})

describe("getItemStock", () => {
  it("reads Quantity and floors", () => {
    expect(getItemStock({ Quantity: 3.7 } as unknown as Item)).toBe(3)
  })
  it("clamps negatives to 0", () => {
    expect(getItemStock({ Quantity: -2 } as unknown as Item)).toBe(0)
  })
  it("returns 0 for missing/invalid", () => {
    expect(getItemStock({} as unknown as Item)).toBe(0)
  })
})

describe("getItemCategory", () => {
  it("reads string category", () => {
    expect(getItemCategory({ category: "  Toys  " } as unknown as Item)).toBe("Toys")
  })
  it("reads object category.name", () => {
    expect(getItemCategory({ category: { name: "Books" } } as unknown as Item)).toBe("Books")
  })
  it("reads CategoryName", () => {
    expect(getItemCategory({ CategoryName: "Food" } as unknown as Item)).toBe("Food")
  })
  it("returns null when none", () => {
    expect(getItemCategory({} as unknown as Item)).toBeNull()
  })
})

describe("getItemMonogram", () => {
  it("uses first letters of first two words", () => {
    expect(getItemMonogram("Blue Widget")).toBe("BW")
  })
  it("falls back to first two chars for single word", () => {
    expect(getItemMonogram("Widget")).toBe("WI")
  })
  it("returns IT for empty", () => {
    expect(getItemMonogram("   ")).toBe("IT")
  })
})
