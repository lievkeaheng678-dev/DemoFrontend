import { cn } from "cn"

interface BrandMarkProps {
  className?: string
}

export function BrandMark({ className }: BrandMarkProps) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={cn("size-9 shrink-0", className)}
    >
      <rect
        x="1"
        y="1"
        width="34"
        height="34"
        rx="8"
        className="fill-foreground stroke-foreground"
        strokeWidth="1.5"
      />
      {/* Architectural K / Kiln arch geometry */}
      <path
        d="M11 9.5V26.5M11 18L19.5 9.5M15.5 13.5L21 26.5"
        className="stroke-background"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="25.5" cy="11.5" r="3" className="fill-primary" />
    </svg>
  )
}
