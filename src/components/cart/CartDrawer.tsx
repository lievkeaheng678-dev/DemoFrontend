import { Link } from "react-router-dom"
import { ArrowRightIcon, ShoppingBagIcon, Trash2Icon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { CartItemRow } from "@/components/cart/CartItemRow"
import { useCart } from "@/hooks/useCart"
import { formatCurrency } from "@/utils/format"

export function CartDrawer() {
  const {
    items,
    itemCount,
    subtotal,
    discountAmount,
    total,
    isCartOpen,
    setIsCartOpen,
    updateQuantity,
    removeItem,
    clearCart,
  } = useCart()

  return (
    <Sheet open={isCartOpen} onOpenChange={setIsCartOpen}>
      <SheetContent side="right" className="flex w-full flex-col gap-0 p-0 sm:max-w-md">
        <SheetHeader className="border-b px-5 py-4 pr-12">
          <div className="flex items-center justify-between gap-2">
            <div>
              <SheetTitle className="flex items-center gap-2 text-base font-semibold">
                <ShoppingBagIcon className="size-4 text-primary" />
                Shopping Cart
              </SheetTitle>
              <SheetDescription>
                {itemCount === 0
                  ? "Your cart is currently empty"
                  : `${itemCount} ${itemCount === 1 ? "item" : "items"} selected`}
              </SheetDescription>
            </div>
            {items.length > 0 && (
              <Button
                variant="ghost"
                size="xs"
                className="text-muted-foreground hover:text-destructive"
                onClick={clearCart}
              >
                <Trash2Icon className="size-3.5" />
                Clear
              </Button>
            )}
          </div>
        </SheetHeader>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
            <div className="flex size-16 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
              <ShoppingBagIcon className="size-7" />
            </div>
            <div className="space-y-1">
              <h3 className="text-base font-semibold">Nothing in your cart yet</h3>
              <p className="text-sm text-muted-foreground">
                Explore our live catalog and add products to start an order.
              </p>
            </div>
            <Button
              onClick={() => setIsCartOpen(false)}
              render={<Link to="/shop" />}
            >
              Browse Products
              <ArrowRightIcon className="size-4" />
            </Button>
          </div>
        ) : (
          <>
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-4">
              <div className="flex flex-col gap-3">
                {items.map((entry) => (
                  <CartItemRow
                    key={String(entry.item.ItemId)}
                    entry={entry}
                    onUpdateQuantity={updateQuantity}
                    onRemove={removeItem}
                  />
                ))}
              </div>
            </div>

            <SheetFooter className="border-t bg-muted/20 px-5 py-4">
              <div className="w-full space-y-2 text-sm">
                <div className="flex items-center justify-between text-muted-foreground">
                  <span>Subtotal</span>
                  <span className="tabular-nums text-foreground">
                    {formatCurrency(subtotal)}
                  </span>
                </div>
             
                <div className="flex items-center justify-between text-base font-semibold">
                  <span>Total</span>
                  <span className="tabular-nums">{formatCurrency(total)}</span>
                </div>
              </div>

              <div className="mt-3 grid gap-2">
                <Button
                  size="lg"
                  className="h-10 w-full rounded-xl font-medium"
                  onClick={() => setIsCartOpen(false)}
                  render={<Link to="/pos" />}
                >
                  Proceed to Checkout
                  <ArrowRightIcon className="size-4" />
                </Button>
                <Button
                  variant="outline"
                  className="h-9 w-full rounded-xl"
                  onClick={() => setIsCartOpen(false)}
                  render={<Link to="/shop" />}
                >
                  Continue Shopping
                </Button>
              </div>
            </SheetFooter>
          </>
        )}
      </SheetContent>
    </Sheet>
  )
}
