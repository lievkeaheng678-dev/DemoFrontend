import { Link } from "react-router-dom"
import { MailIcon, MapPinIcon, PhoneIcon } from "lucide-react"
import { BrandMark } from "@/components/brand/BrandMark"

export function StoreFooter() {
  return (
    <footer
      id="contact"
      className="border-t border-foreground/15 bg-foreground text-background"
    >
      <div className="mx-auto grid w-full max-w-[1360px] gap-10 px-4 py-14 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
        <div className="space-y-4">
          <Link to="/" className="inline-flex items-center gap-3">
            <BrandMark className="size-9 rounded-lg ring-1 ring-background/20" />
            <div className="flex flex-col">
              <span className="text-base font-bold leading-none tracking-[0.08em] uppercase">
                KILN &amp; CO.
              </span>
              <span className="mt-1 text-[10px] tracking-[0.12em] text-background/60 uppercase">
                Goods &amp; Counter POS
              </span>
            </div>
          </Link>
          <p className="max-w-xs text-sm leading-relaxed text-background/70">
            Crafted by KeaHeng after 4 weeks of full-stack engineering with React, Express.js, and PostgreSQL.
          </p>
          <div className="flex items-center gap-2 pt-1">
            {["Facebook", "Instagram", "LinkedIn"].map((network) => (
              <a
                key={network}
                href={`#${network.toLowerCase()}`}
                onClick={(e) => e.preventDefault()}
                className="rounded-lg border border-background/20 bg-background/5 px-2.5 py-1.5 text-xs font-medium text-background/75 transition-colors hover:border-primary hover:bg-primary hover:text-primary-foreground"
              >
                {network}
              </a>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          <h3 className="text-xs font-semibold tracking-[0.14em] text-background/60 uppercase">
            Shop
          </h3>
          <ul className="space-y-2.5 text-sm text-background/80">
            <li>
              <Link to="/shop" className="transition-colors hover:text-primary">
                All Products
              </Link>
            </li>
            <li>
              <Link to="/shop?filter=in-stock" className="transition-colors hover:text-primary">
                In Stock Items
              </Link>
            </li>
            <li>
              <Link to="/shop?sort=price-asc" className="transition-colors hover:text-primary">
                Best Value
              </Link>
            </li>
            <li>
              <Link to="/pos" className="transition-colors hover:text-primary">
                POS Quick Order
              </Link>
            </li>
          </ul>
        </div>

        <div className="space-y-3">
          <h3 className="text-xs font-semibold tracking-[0.14em] text-background/60 uppercase">
            Account
          </h3>
          <ul className="space-y-2.5 text-sm text-background/80">
            <li>
              <Link to="/orders" className="transition-colors hover:text-primary">
                Order History
              </Link>
            </li>
            <li>
              <Link to="/login" className="transition-colors hover:text-primary">
                Sign In
              </Link>
            </li>
          </ul>
        </div>

        <div className="space-y-3">
          <h3 className="text-xs font-semibold tracking-[0.14em] text-background/60 uppercase">
            Counter &amp; Contact
          </h3>
          <ul className="space-y-3 text-sm text-background/80">
            <li className="flex items-start gap-2.5">
              <MapPinIcon className="mt-0.5 size-4 shrink-0 text-primary" />
              <span>Svay DangKum District, Siem Reap, Cambodia</span>
            </li>
            <li className="flex items-center gap-2.5">
              <PhoneIcon className="size-4 shrink-0 text-primary" />
              <span>+855 17 682 365</span>
            </li>
            <li className="flex items-center gap-2.5">
              <MailIcon className="size-4 shrink-0 text-primary" />
              <span>lievkeaheng678@gmail.com</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-background/12">
        <div className="mx-auto flex w-full max-w-[1360px] flex-col items-center justify-between gap-2 px-4 py-5 text-xs text-background/60 sm:flex-row sm:px-6 lg:px-8">
          <p>© {new Date().getFullYear()} KILN &amp; CO. — Live Inventory Storefront</p>
          <p>React + Express.js + PostgreSQL</p>
        </div>
      </div>
    </footer>
  )
}
