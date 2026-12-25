import { Link } from "react-router-dom"
import { MailIcon, MapPinIcon, PhoneIcon, StoreIcon } from "lucide-react"

export function StoreFooter() {
  return (
    <footer
      id="contact"
      className="border-t bg-card/60 text-foreground"
    >
      <div className="mx-auto grid w-full max-w-[1360px] gap-10 px-4 py-14 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
        <div className="space-y-4">
          <Link to="/" className="inline-flex items-center gap-2.5">
            <div className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <StoreIcon className="size-4.5" />
            </div>
            <span className="text-base font-bold tracking-tight">Full Stack Demo </span>
          </Link>
          <p className="max-w-xs text-sm leading-relaxed text-muted-foreground">
        Made by KeaHeng after for 4 weeks of building (React + Node.jes (express) Postgres SQL)
          </p>
          <div className="flex items-center gap-2 pt-1">
            {["Facebook", "Instagram", "LinkedIn"].map((network) => (
              <a
                key={network}
                href={`#${network.toLowerCase()}`}
                onClick={(e) => e.preventDefault()}
                className="rounded-lg border bg-background px-2.5 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
              >
                {network}
              </a>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          <h3 className="text-sm font-semibold">Shop</h3>
          <ul className="space-y-2.5 text-sm text-muted-foreground">
            <li>
              <Link to="/shop" className="transition-colors hover:text-foreground">
                All Products
              </Link>
            </li>
            <li>
              <Link to="/shop?filter=in-stock" className="transition-colors hover:text-foreground">
                In Stock Items
              </Link>
            </li>
            <li>
              <Link to="/shop?sort=price-asc" className="transition-colors hover:text-foreground">
                Best Value
              </Link>
            </li>
            <li>
              <Link to="/pos" className="transition-colors hover:text-foreground">
                POS Quick Order
              </Link>
            </li>
          </ul>
        </div>

        <div className="space-y-3">
          <h3 className="text-sm font-semibold">Account</h3>
          <ul className="space-y-2.5 text-sm text-muted-foreground">
            <li>
              <Link to="/orders" className="transition-colors hover:text-foreground">
                Order History
              </Link>
            </li>
            <li>
              <Link to="/login" className="transition-colors hover:text-foreground">
                Sign In
              </Link>
            </li>
          
          </ul>
        </div>

        <div className="space-y-3">
          <h3 className="text-sm font-semibold">Contact</h3>
          <ul className="space-y-3 text-sm text-muted-foreground">
            <li className="flex items-start gap-2.5">
              <MapPinIcon className="mt-0.5 size-4 shrink-0 text-primary" />
              <span>Svay DangKum district, Siem Reap Cambodia</span>
            </li>
            <li className="flex items-center gap-2.5">
              <PhoneIcon className="size-4 shrink-0 text-primary" />
              <span>+855 17682365</span>
            </li>
            <li className="flex items-center gap-2.5">
              <MailIcon className="size-4 shrink-0 text-primary" />
              <span>lievkeaheng678@gmail.com</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-border/60">
        <div className="mx-auto flex w-full max-w-[1360px] flex-col items-center justify-between gap-2 px-4 py-5 text-xs text-muted-foreground sm:flex-row sm:px-6 lg:px-8">
       
          <p>Full Stack Development API React + Express.js</p>
        </div>
      </div>
    </footer>
  )
}
