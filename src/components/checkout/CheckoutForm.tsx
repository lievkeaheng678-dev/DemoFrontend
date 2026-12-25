import { useState } from "react"
import { useForm } from "@tanstack/react-form"
import {
  BanknoteIcon,
  Building2Icon,
  CreditCardIcon,
  QrCodeIcon,
  CheckCircle2Icon,
  UserCheckIcon,
} from "lucide-react"
import * as z from "zod"
import { cn } from "cn"
import { Button } from "@/components/ui/button"
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Spinner } from "@/components/ui/spinner"
import { Textarea } from "@/components/ui/textarea"
import { useCustomer } from "@/hooks/useCustomer"
import type { Customer } from "@/types/customer"
import type { OrderCustomerInfo, PaymentMethod } from "@/types/order"
import { formatCurrency } from "@/utils/format"
import { getAccessToken } from "@/utils/tokenStorage"

const checkoutSchema = z.object({
  name: z.string().trim().min(2, "Customer name is required"),
  companyName: z.string().trim(),
  phone: z.string().trim().min(6, "Enter a valid phone number"),
  email: z.string().trim().email("Enter a valid email address"),
  address: z.string().trim(),
  notes: z.string().trim(),
})

const PAYMENT_OPTIONS: Array<{
  id: PaymentMethod
  label: string
  description: string
  icon: typeof BanknoteIcon
}> = [
  { id: "cash", label: "Cash", description: "Pay at counter", icon: BanknoteIcon },
  { id: "card", label: "Card", description: "Debit / Credit", icon: CreditCardIcon },
  { id: "qr", label: "QR Pay", description: "Instant scan", icon: QrCodeIcon },
  { id: "bank_transfer", label: "Transfer", description: "Bank pending", icon: Building2Icon },
]

interface CheckoutFormProps {
  total: number
  itemCount: number
  isSubmitting: boolean
  hideSubmitButton?: boolean
  onSubmitOrder: (payload: {
    customer: OrderCustomerInfo
    paymentMethod: PaymentMethod
    notes?: string
  }) => void
}

export function CheckoutForm({
  total,
  itemCount,
  isSubmitting,
  hideSubmitButton = false,
  onSubmitOrder,
}: CheckoutFormProps) {
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("card")
  const [selectedCustomerId, setSelectedCustomerId] = useState<string>("")
  const [customerSearch, setCustomerSearch] = useState("")
  const [showLookup, setShowLookup] = useState(false)

  const hasToken = Boolean(getAccessToken())
  const customersQuery = useCustomer(customerSearch.trim(), 1, 8)
  const existingCustomers = hasToken ? (customersQuery.data?.data ?? []) : []

  const form = useForm({
    defaultValues: {
      name: "",
      companyName: "",
      phone: "",
      email: "",
      address: "",
      notes: "",
    },
    validators: {
      onSubmit: checkoutSchema,
    },
    onSubmit: async ({ value }) => {
      onSubmitOrder({
        customer: {
          customerId: selectedCustomerId || undefined,
          name: value.name.trim(),
          companyName: value.companyName.trim() || undefined,
          phone: value.phone.trim(),
          email: value.email.trim(),
          address: value.address.trim() || undefined,
        },
        paymentMethod,
        notes: value.notes.trim() || undefined,
      })
    },
  })

  const applyExistingCustomer = (customer: Customer) => {
    setSelectedCustomerId(String(customer.CustomerId))
    form.setFieldValue("name", customer.CustomerName ?? "")
    form.setFieldValue("companyName", customer.CompanyName ?? "")
    form.setFieldValue("phone", customer.Phone ?? "")
    form.setFieldValue("email", customer.Email ?? "")
    form.setFieldValue("address", customer.Address ?? "")
    setShowLookup(false)
  }

  return (
    <form
      id="pos-checkout-form"
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault()
        form.handleSubmit()
      }}
    >
      {/* Existing backend customer picker (available when authenticated) */}
      {hasToken && (
        <div className="space-y-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="w-full justify-between rounded-xl"
            onClick={() => setShowLookup((prev) => !prev)}
          >
            <span className="inline-flex items-center gap-2">
              <UserCheckIcon className="size-3.5 text-primary" />
              {selectedCustomerId
                ? `Linked Customer #${selectedCustomerId}`
                : "Select existing customer"}
            </span>
            <span className="text-xs text-muted-foreground">
              {showLookup ? "Hide" : "Browse"}
            </span>
          </Button>

          {showLookup && (
            <div className="space-y-2 rounded-xl border bg-muted/30 p-2.5">
              <Input
                value={customerSearch}
                onChange={(e) => setCustomerSearch(e.target.value)}
                placeholder="Search customers by name..."
                className="h-8 bg-background text-xs"
              />
              <div className="max-h-36 space-y-1 overflow-y-auto">
                {customersQuery.isLoading ? (
                  <p className="py-2 text-center text-xs text-muted-foreground">
                    Loading customers...
                  </p>
                ) : existingCustomers.length === 0 ? (
                  <p className="py-2 text-center text-xs text-muted-foreground">
                    No matching customers found.
                  </p>
                ) : (
                  existingCustomers.map((c) => (
                    <button
                      key={String(c.CustomerId)}
                      type="button"
                      onClick={() => applyExistingCustomer(c)}
                      className="flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs transition-colors hover:bg-background"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-medium">{c.CustomerName}</p>
                        <p className="truncate text-[11px] text-muted-foreground">
                          {c.Email || c.Phone}
                        </p>
                      </div>
                      <span className="shrink-0 text-[11px] text-muted-foreground">
                        #{String(c.CustomerId)}
                      </span>
                    </button>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      )}

      <FieldGroup className="gap-3">
        <form.Field name="name">
          {(field) => {
            const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid
            return (
              <Field data-invalid={isInvalid} className="gap-1.5">
                <FieldLabel htmlFor="checkout-name" className="text-xs">
                  Customer name *
                </FieldLabel>
                <Input
                  id="checkout-name"
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(e) => field.handleChange(e.target.value)}
                  aria-invalid={isInvalid}
                  placeholder="Full name"
                  className="h-9 rounded-xl"
                  disabled={isSubmitting}
                />
                {isInvalid && <FieldError errors={field.state.meta.errors} />}
              </Field>
            )
          }}
        </form.Field>

        <div className="grid gap-3 sm:grid-cols-2">
          <form.Field name="phone">
            {(field) => {
              const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid
              return (
                <Field data-invalid={isInvalid} className="gap-1.5">
                  <FieldLabel htmlFor="checkout-phone" className="text-xs">
                    Phone *
                  </FieldLabel>
                  <Input
                    id="checkout-phone"
                    type="tel"
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onChange={(e) => field.handleChange(e.target.value)}
                    aria-invalid={isInvalid}
                    placeholder="+1 555 000 0000"
                    className="h-9 rounded-xl"
                    disabled={isSubmitting}
                  />
                  {isInvalid && <FieldError errors={field.state.meta.errors} />}
                </Field>
              )
            }}
          </form.Field>

          <form.Field name="email">
            {(field) => {
              const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid
              return (
                <Field data-invalid={isInvalid} className="gap-1.5">
                  <FieldLabel htmlFor="checkout-email" className="text-xs">
                    Email *
                  </FieldLabel>
                  <Input
                    id="checkout-email"
                    type="email"
                    value={field.state.value}
                    onBlur={field.handleBlur}
                    onChange={(e) => field.handleChange(e.target.value)}
                    aria-invalid={isInvalid}
                    placeholder="name@email.com"
                    className="h-9 rounded-xl"
                    disabled={isSubmitting}
                  />
                  {isInvalid && <FieldError errors={field.state.meta.errors} />}
                </Field>
              )
            }}
          </form.Field>
        </div>

        <form.Field name="address">
          {(field) => (
            <Field className="gap-1.5">
              <FieldLabel htmlFor="checkout-address" className="text-xs">
                Delivery address
              </FieldLabel>
              <Input
                id="checkout-address"
                value={field.state.value}
                onBlur={field.handleBlur}
                onChange={(e) => field.handleChange(e.target.value)}
                placeholder="Street, city (optional for pickup)"
                className="h-9 rounded-xl"
                disabled={isSubmitting}
              />
            </Field>
          )}
        </form.Field>

        <form.Field name="notes">
          {(field) => (
            <Field className="gap-1.5">
              <FieldLabel htmlFor="checkout-notes" className="text-xs">
                Order notes
              </FieldLabel>
              <Textarea
                id="checkout-notes"
                value={field.state.value}
                onBlur={field.handleBlur}
                onChange={(e) => field.handleChange(e.target.value)}
                placeholder="Delivery instructions or reference..."
                className="min-h-14 resize-none rounded-xl text-xs"
                disabled={isSubmitting}
              />
            </Field>
          )}
        </form.Field>
      </FieldGroup>

      {/* Payment method */}
      <div className="space-y-2">
        <p className="text-xs font-medium text-foreground">Payment method</p>
        <div className="grid grid-cols-2 gap-2">
          {PAYMENT_OPTIONS.map((option) => {
            const Icon = option.icon
            const active = paymentMethod === option.id
            return (
              <button
                key={option.id}
                type="button"
                onClick={() => setPaymentMethod(option.id)}
                className={cn(
                  "flex items-center gap-2.5 rounded-xl border p-2.5 text-left transition-all",
                  active
                    ? "border-primary bg-primary/5 ring-1 ring-primary/30"
                    : "border-border bg-background hover:bg-muted/50"
                )}
              >
                <div
                  className={cn(
                    "flex size-8 shrink-0 items-center justify-center rounded-lg",
                    active
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground"
                  )}
                >
                  <Icon className="size-4" />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold">{option.label}</p>
                  <p className="truncate text-[11px] text-muted-foreground">
                    {option.description}
                  </p>
                </div>
              </button>
            )
          })}
        </div>
      </div>

      {!hideSubmitButton && (
        <Button
          type="submit"
          size="lg"
          className="h-11 w-full rounded-xl text-sm font-semibold shadow-sm"
          disabled={itemCount === 0 || isSubmitting}
        >
          {isSubmitting ? (
            <>
              <Spinner className="mr-2 size-4" />
              Processing Order…
            </>
          ) : (
            <>
              <CheckCircle2Icon className="size-4" />
              Confirm Order · {formatCurrency(total)}
            </>
          )}
        </Button>
      )}
    </form>
  )
}
