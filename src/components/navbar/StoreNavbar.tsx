import { useState } from "react"
import { Link, NavLink, useNavigate } from "react-router-dom"
import { useQueryClient } from "@tanstack/react-query"
import {
  LayoutDashboardIcon,
  LogOutIcon,
  MenuIcon,
  MoonIcon,
  PackageIcon,
  ReceiptTextIcon,
  ShoppingBagIcon,
  StoreIcon,
  SunIcon,
  UserIcon,
} from "lucide-react"
import { toast } from "sonner"
import { cn } from "cn"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { useTheme } from "@/components/theme-provider"
import { useCart } from "@/hooks/useCart"
import { getInitials } from "@/utils/format"
import { getAccessToken, getTokenUser, removeAccessToken } from "@/utils/tokenStorage"

const navItems = [
  { label: "Home", to: "/", end: true },
  { label: "Shop", to: "/shop" },
  { label: "Categories", to: "/#categories" },
  { label: "POS Order", to: "/pos" },
  { label: "About", to: "/#about" },
  { label: "Contact", to: "/#contact" },
]

export function StoreNavbar() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const { itemCount, setIsCartOpen } = useCart()
  const { resolvedTheme, toggleTheme } = useTheme()
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const token = getAccessToken()
  const user = token ? getTokenUser() ?? { name: "Account", email: "Signed in" } : null

  const handleLogout = () => {
    removeAccessToken()
    queryClient.clear()
    toast.success("Signed out successfully")
    navigate("/", { replace: true })
  }

  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 w-full max-w-[1360px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link to="/" className="flex shrink-0 items-center gap-2.5">
          <div className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-xs">
            <StoreIcon className="size-4.5" />
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-bold leading-none tracking-tight text-foreground sm:text-base">
              Testing E-Commerce
            </span>
            <span className="mt-0.5 hidden text-[11px] font-medium text-muted-foreground sm:block">
              E-Commerce Demo For Testing
            </span>
          </div>
        </Link>

        {/* Desktop navigation */}
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Main navigation">
          {navItems.map((item) => {
            if (item.to.includes("#")) {
              return (
                <a
                  key={item.label}
                  href={item.to}
                  className="rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                >
                  {item.label}
                </a>
              )
            }
            return (
              <NavLink
                key={item.label}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  cn(
                    "rounded-lg px-3 py-2 text-sm font-medium transition-colors hover:bg-muted hover:text-foreground",
                    isActive
                      ? "bg-muted/80 text-foreground"
                      : "text-muted-foreground"
                  )
                }
              >
                {item.label}
              </NavLink>
            )
          })}
        </nav>

        {/* Right actions */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          <Button
            variant="ghost"
            size="icon"
            className="rounded-xl"
            onClick={toggleTheme}
            aria-label="Toggle color theme"
            title={resolvedTheme === "dark" ? "Light mode" : "Dark mode"}
          >
            {resolvedTheme === "dark" ? (
              <SunIcon className="size-4" />
            ) : (
              <MoonIcon className="size-4" />
            )}
          </Button>

          <Button
            variant="outline"
            size="sm"
            className="relative h-9 gap-2 rounded-xl px-3"
            onClick={() => setIsCartOpen(true)}
            aria-label="Open shopping cart"
          >
            <ShoppingBagIcon className="size-4" />
            <span className="hidden sm:inline">Cart</span>
            <span
              className={cn(
                "inline-flex min-w-5 items-center justify-center rounded-full px-1.5 py-0.5 text-[11px] font-semibold leading-none tabular-nums",
                itemCount > 0
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground"
              )}
            >
              {itemCount}
            </span>
          </Button>

          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <Button
                    variant="ghost"
                    className="h-9 gap-2 rounded-xl px-2"
                    aria-label="User menu"
                  />
                }
              >
                <Avatar className="size-7 border">
                  <AvatarFallback className="bg-primary/10 text-[11px] font-semibold text-primary">
                    {getInitials(user.name)}
                  </AvatarFallback>
                </Avatar>
                <span className="hidden max-w-28 truncate text-sm font-medium md:inline">
                  {user.name}
                </span>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuGroup>
                  <DropdownMenuLabel className="font-normal">
                    <div className="flex flex-col gap-0.5 py-0.5">
                      <span className="truncate text-sm font-medium">{user.name}</span>
                      <span className="truncate text-xs text-muted-foreground">
                        {user.email}
                      </span>
                    </div>
                  </DropdownMenuLabel>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuGroup>
                  <DropdownMenuItem onClick={() => navigate("/orders")}>
                    <ReceiptTextIcon className="size-4" />
                    Order History
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => navigate("/pos")}>
                    <PackageIcon className="size-4" />
                    POS Terminal
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => navigate("/admin")}>
                    <LayoutDashboardIcon className="size-4" />
                    Admin Console
                  </DropdownMenuItem>
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuItem variant="destructive" onClick={handleLogout}>
                  <LogOutIcon className="size-4" />
                  Sign out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Button
              size="sm"
              className="hidden h-9 rounded-xl px-3.5 sm:inline-flex"
              render={<Link to="/login" />}
            >
              <UserIcon className="size-4" />
              Sign in
            </Button>
          )}

          {/* Mobile menu */}
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon"
                  className="rounded-xl lg:hidden"
                  aria-label="Open menu"
                />
              }
            >
              <MenuIcon className="size-5" />
            </SheetTrigger>
            <SheetContent side="right" className="w-72 p-0">
              <SheetHeader className="border-b px-5 py-4">
                <SheetTitle className="flex items-center gap-2 text-base">
                  <StoreIcon className="size-4 text-primary" />
                  NovaCommerce
                </SheetTitle>
              </SheetHeader>
              <nav className="flex flex-col gap-1 p-4" aria-label="Mobile navigation">
                {navItems.map((item) => {
                  if (item.to.includes("#")) {
                    return (
                      <a
                        key={item.label}
                        href={item.to}
                        onClick={() => setMobileOpen(false)}
                        className="rounded-xl px-3 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                      >
                        {item.label}
                      </a>
                    )
                  }
                  return (
                    <NavLink
                      key={item.label}
                      to={item.to}
                      end={item.end}
                      onClick={() => setMobileOpen(false)}
                      className={({ isActive }) =>
                        cn(
                          "rounded-xl px-3 py-2.5 text-sm font-medium transition-colors hover:bg-muted hover:text-foreground",
                          isActive
                            ? "bg-muted text-foreground"
                            : "text-muted-foreground"
                        )
                      }
                    >
                      {item.label}
                    </NavLink>
                  )
                })}
                <div className="my-2 border-t" />
                {user ? (
                  <>
                    <Link
                      to="/admin"
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
                    >
                      <LayoutDashboardIcon className="size-4" />
                      Admin Console
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        setMobileOpen(false)
                        handleLogout()
                      }}
                      className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-destructive hover:bg-destructive/10"
                    >
                      <LogOutIcon className="size-4" />
                      Sign out
                    </button>
                  </>
                ) : (
                  <Button
                    className="mt-1 w-full rounded-xl"
                    onClick={() => setMobileOpen(false)}
                    render={<Link to="/login" />}
                  >
                    <UserIcon className="size-4" />
                    Sign in
                  </Button>
                )}
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  )
}
