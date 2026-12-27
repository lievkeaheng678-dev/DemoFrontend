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
  SearchIcon,
  ShoppingBagIcon,
  SunIcon,
  TerminalIcon,
  UserIcon,
} from "lucide-react"
import { toast } from "sonner"
import { cn } from "cn"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { BrandMark } from "@/components/brand/BrandMark"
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
import { Input } from "@/components/ui/input"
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
  { label: "Catalog", to: "/shop" },
  { label: "Categories", to: "/#categories" },
  { label: "Orders", to: "/orders" },
]

export function StoreNavbar() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [navSearch, setNavSearch] = useState("")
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

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const query = navSearch.trim()
    setMobileOpen(false)
    if (query) {
      navigate(`/shop?q=${encodeURIComponent(query)}`)
    } else {
      navigate("/shop")
    }
  }

  return (
    <header className="sticky top-0 z-40 border-b border-foreground/12 bg-background/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 w-full max-w-[1360px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link to="/" className="group flex shrink-0 items-center gap-2.5">
          <BrandMark className="size-8 transition-transform duration-200 group-hover:scale-[1.03]" />
          <div className="flex flex-col">
            <span className="text-sm font-bold leading-none tracking-[0.06em] text-foreground uppercase sm:text-base">
              KILN &amp; CO.
            </span>
            <span className="mt-0.5 hidden text-[10px] font-medium tracking-[0.12em] text-muted-foreground uppercase sm:block">
              Siem Reap Store
            </span>
          </div>
        </Link>

        {/* Desktop navigation */}
        <nav className="hidden items-center gap-1 md:flex" aria-label="Main navigation">
          {navItems.map((item) => {
            if (item.to.includes("#")) {
              return (
                <a
                  key={item.label}
                  href={item.to}
                  className="rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted/70 hover:text-foreground"
                >
                  {item.label}
                </a>
              )
            }
            return (
              <NavLink
                key={item.label}
                to={item.to}
                className={({ isActive }) =>
                  cn(
                    "relative rounded-lg px-3 py-2 text-sm font-medium transition-colors hover:bg-muted/70 hover:text-foreground",
                    isActive
                      ? "font-semibold text-foreground after:absolute after:right-3 after:bottom-1 after:left-3 after:h-0.5 after:rounded-full after:bg-primary"
                      : "text-muted-foreground"
                  )
                }
              >
                {item.label}
              </NavLink>
            )
          })}
        </nav>

        {/* Compact Search */}
        <form
          onSubmit={handleSearchSubmit}
          className="relative hidden max-w-xs flex-1 lg:block"
          role="search"
        >
          <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={navSearch}
            onChange={(e) => setNavSearch(e.target.value)}
            placeholder="Search goods..."
            aria-label="Search catalog"
            className="h-9 rounded-lg border-foreground/15 bg-card pr-3 pl-8 text-xs placeholder:text-muted-foreground"
          />
        </form>

        {/* Right actions */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Subtle staff POS link */}
          <Button
            variant="ghost"
            size="sm"
            className="hidden h-8 gap-1.5 rounded-lg px-2.5 text-xs font-medium text-muted-foreground hover:text-foreground sm:inline-flex"
            title="Staff Counter POS Terminal"
            render={<Link to="/pos" />}
          >
            <TerminalIcon className="size-3.5" />
            <span className="hidden xl:inline">POS</span>
          </Button>

          <Button
            variant="ghost"
            size="icon"
            className="size-9 rounded-lg text-muted-foreground hover:text-foreground"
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
            size="sm"
            className="relative h-9 gap-2 rounded-lg px-3.5 font-semibold"
            onClick={() => setIsCartOpen(true)}
            aria-label="Open shopping bag"
          >
            <ShoppingBagIcon className="size-4" />
            <span>Bag</span>
            <span
              className={cn(
                "inline-flex min-w-5 items-center justify-center rounded-full px-1.5 py-0.5 text-[11px] font-bold leading-none tabular-nums",
                itemCount > 0
                  ? "bg-background text-foreground"
                  : "bg-primary-foreground/20 text-primary-foreground"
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
                    className="h-9 gap-2 rounded-lg px-2"
                    aria-label="User menu"
                  />
                }
              >
                <Avatar className="size-7 border border-foreground/15">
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
              variant="outline"
              size="sm"
              className="hidden h-9 rounded-lg px-3 sm:inline-flex"
              render={<Link to="/login" />}
            >
              <UserIcon className="size-3.5" />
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
                  className="rounded-lg md:hidden"
                  aria-label="Open menu"
                />
              }
            >
              <MenuIcon className="size-5" />
            </SheetTrigger>
            <SheetContent side="right" className="w-72 p-0">
              <SheetHeader className="border-b px-5 py-4">
                <SheetTitle className="flex items-center gap-2.5 text-base font-bold tracking-[0.06em] uppercase">
                  <BrandMark className="size-7" />
                  KILN &amp; CO.
                </SheetTitle>
              </SheetHeader>
              <div className="p-4">
                <form onSubmit={handleSearchSubmit} className="relative mb-4">
                  <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    value={navSearch}
                    onChange={(e) => setNavSearch(e.target.value)}
                    placeholder="Search goods..."
                    className="h-9 rounded-lg pl-8 text-xs"
                  />
                </form>

                <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
                  {navItems.map((item) => {
                    if (item.to.includes("#")) {
                      return (
                        <a
                          key={item.label}
                          href={item.to}
                          onClick={() => setMobileOpen(false)}
                          className="rounded-lg px-3 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                        >
                          {item.label}
                        </a>
                      )
                    }
                    return (
                      <NavLink
                        key={item.label}
                        to={item.to}
                        onClick={() => setMobileOpen(false)}
                        className={({ isActive }) =>
                          cn(
                            "rounded-lg px-3 py-2.5 text-sm font-medium transition-colors hover:bg-muted hover:text-foreground",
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
                  <Link
                    to="/pos"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
                  >
                    <TerminalIcon className="size-4" />
                    Staff Counter POS
                  </Link>
                  <div className="my-2 border-t" />
                  {user ? (
                    <>
                      <Link
                        to="/admin"
                        onClick={() => setMobileOpen(false)}
                        className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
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
                        className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-destructive hover:bg-destructive/10"
                      >
                        <LogOutIcon className="size-4" />
                        Sign out
                      </button>
                    </>
                  ) : (
                    <Button
                      className="mt-1 w-full rounded-lg"
                      onClick={() => setMobileOpen(false)}
                      render={<Link to="/login" />}
                    >
                      <UserIcon className="size-4" />
                      Sign in
                    </Button>
                  )}
                </nav>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  )
}
