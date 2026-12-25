import { useEffect } from "react"
import { useForm } from "@tanstack/react-form"
import { toast } from "sonner"
import * as z from "zod"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Spinner } from "@/components/ui/spinner"
import { useCreateCustomer, useUpdateCustomer } from "@/hooks/useCustomer"
import { getErrorMessage } from "@/services/lib/axios"
import type { Customer } from "@/types/customer"

interface Props {
  openCustomer: boolean
  setOpenCustomer: (open: boolean) => void
  customer?: Customer
}

const customerSchema = z.object({
  CustomerName: z.string().trim().min(1, "Customer name is required"),
  CompanyName: z.string().trim().min(1, "Company name is required"),
  Phone: z.string().trim().min(1, "Phone number is required"),
  Email: z.string().trim().email("Invalid email address"),
  Address: z.string().trim().min(1, "Address is required"),
})

export type CustomerSchema = z.infer<typeof customerSchema>

export function CustomerForm({ openCustomer, setOpenCustomer, customer }: Props) {
  const { mutate: updateCustomerMutate, isPending: isUpdating } = useUpdateCustomer()
  const { mutate: createCustomerMutate, isPending: isCreating } = useCreateCustomer()
  const isSaving = isCreating || isUpdating

  const form = useForm({
    defaultValues: {
      CustomerName: customer?.CustomerName ?? "",
      CompanyName: customer?.CompanyName ?? "",
      Phone: customer?.Phone ?? "",
      Email: customer?.Email ?? "",
      Address: customer?.Address ?? "",
    },
    validators: {
      onSubmit: customerSchema,
    },
    onSubmit: async ({ value }) => {
      if (customer) {
        updateCustomerMutate(
          { id: customer.CustomerId, request: value },
          {
            onSuccess: () => {
              toast.success("Customer updated successfully")
              setOpenCustomer(false)
              form.reset()
            },
            onError: (err) => {
              toast.error(getErrorMessage(err, "Failed to update customer"))
            },
          }
        )
      } else {
        createCustomerMutate(value, {
          onSuccess: () => {
            toast.success("Customer created successfully")
            setOpenCustomer(false)
            form.reset()
          },
          onError: (err) => {
            toast.error(getErrorMessage(err, "Failed to create customer"))
          },
        })
      }
    },
  })

  useEffect(() => {
    if (openCustomer) {
      form.reset({
        CustomerName: customer?.CustomerName ?? "",
        CompanyName: customer?.CompanyName ?? "",
        Phone: customer?.Phone ?? "",
        Email: customer?.Email ?? "",
        Address: customer?.Address ?? "",
      })
    }
  }, [openCustomer, customer, form])

  return (
    <Dialog open={openCustomer} onOpenChange={setOpenCustomer}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{customer ? "Edit customer" : "Create customer"}</DialogTitle>
          <DialogDescription>
            {customer
              ? "Update customer contact and company details."
              : "Add a new customer record to your directory."}
          </DialogDescription>
        </DialogHeader>

        <form
          id="customer-form"
          onSubmit={(e) => {
            e.preventDefault()
            form.handleSubmit()
          }}
        >
          <FieldGroup className="gap-4">
            <form.Field name="CustomerName">
              {(field) => {
                const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid
                return (
                  <Field data-invalid={isInvalid}>
                    <FieldLabel htmlFor={field.name}>Customer Name</FieldLabel>
                    <Input
                      id={field.name}
                      name={field.name}
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      onChange={(e) => field.handleChange(e.target.value)}
                      aria-invalid={isInvalid}
                      placeholder="Enter customer name"
                      disabled={isSaving}
                    />
                    {isInvalid && <FieldError errors={field.state.meta.errors} />}
                  </Field>
                )
              }}
            </form.Field>

            <form.Field name="CompanyName">
              {(field) => {
                const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid
                return (
                  <Field data-invalid={isInvalid}>
                    <FieldLabel htmlFor={field.name}>Company Name</FieldLabel>
                    <Input
                      id={field.name}
                      name={field.name}
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      onChange={(e) => field.handleChange(e.target.value)}
                      aria-invalid={isInvalid}
                      placeholder="Enter company name"
                      disabled={isSaving}
                    />
                    {isInvalid && <FieldError errors={field.state.meta.errors} />}
                  </Field>
                )
              }}
            </form.Field>

            <div className="grid gap-4 sm:grid-cols-2">
              <form.Field name="Phone">
                {(field) => {
                  const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid
                  return (
                    <Field data-invalid={isInvalid}>
                      <FieldLabel htmlFor={field.name}>Phone</FieldLabel>
                      <Input
                        id={field.name}
                        name={field.name}
                        value={field.state.value}
                        onBlur={field.handleBlur}
                        onChange={(e) => field.handleChange(e.target.value)}
                        aria-invalid={isInvalid}
                        placeholder="Phone number"
                        disabled={isSaving}
                      />
                      {isInvalid && <FieldError errors={field.state.meta.errors} />}
                    </Field>
                  )
                }}
              </form.Field>

              <form.Field name="Email">
                {(field) => {
                  const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid
                  return (
                    <Field data-invalid={isInvalid}>
                      <FieldLabel htmlFor={field.name}>Email</FieldLabel>
                      <Input
                        id={field.name}
                        name={field.name}
                        type="email"
                        value={field.state.value}
                        onBlur={field.handleBlur}
                        onChange={(e) => field.handleChange(e.target.value)}
                        aria-invalid={isInvalid}
                        placeholder="name@company.com"
                        disabled={isSaving}
                      />
                      {isInvalid && <FieldError errors={field.state.meta.errors} />}
                    </Field>
                  )
                }}
              </form.Field>
            </div>

            <form.Field name="Address">
              {(field) => {
                const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid
                return (
                  <Field data-invalid={isInvalid}>
                    <FieldLabel htmlFor={field.name}>Address</FieldLabel>
                    <Input
                      id={field.name}
                      name={field.name}
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      onChange={(e) => field.handleChange(e.target.value)}
                      aria-invalid={isInvalid}
                      placeholder="City or full address"
                      disabled={isSaving}
                    />
                    {isInvalid && <FieldError errors={field.state.meta.errors} />}
                  </Field>
                )
              }}
            </form.Field>
          </FieldGroup>
        </form>

        <DialogFooter>
          <DialogClose render={<Button variant="outline" disabled={isSaving} />}>
            Cancel
          </DialogClose>
          <Button type="submit" form="customer-form" disabled={isSaving}>
            {isSaving && <Spinner className="mr-2 size-4" />}
            {customer ? "Save changes" : "Create customer"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default CustomerForm
