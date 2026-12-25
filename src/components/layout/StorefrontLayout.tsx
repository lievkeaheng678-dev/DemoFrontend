import { Outlet } from "react-router-dom"
import { CartDrawer } from "@/components/cart/CartDrawer"
import { StoreFooter } from "@/components/layout/StoreFooter"
import { StoreNavbar } from "@/components/navbar/StoreNavbar"

interface StorefrontLayoutProps {
  hideFooter?: boolean
}

export function StorefrontLayout({ hideFooter = false }: StorefrontLayoutProps) {
  return (
    <div className="flex min-h-svh flex-col bg-background text-foreground">
      <StoreNavbar />
      <main className="flex-1">
        <Outlet />
      </main>
      {!hideFooter && <StoreFooter />}
      <CartDrawer />
    </div>
  )
}
