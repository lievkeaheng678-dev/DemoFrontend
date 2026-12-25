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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Spinner } from "@/components/ui/spinner"
import { useCreateEmployee, useUpdateEmployee } from "@/hooks/useEmployee"
import { getErrorMessage } from "@/services/lib/axios"
import type { Employee } from "@/types/employee"

interface Props {
  openEmployee: boolean
  setOpenEmployee: (open: boolean) => void
  employee?: Employee
}

const employeeSchema = z.object({
  EmployeeName: z.string().trim().min(1, "Employee name is required"),
  Sex: z.boolean({ message: "Sex is required" }),
  DoB: z.string().min(1, "Date of birth is required"),
  Address: z.string().trim().min(1, "Address is required"),
  NumberOfChildren: z.string().trim().min(1, "Number of children is required"),
  HiredDate: z.string().min(1, "Hired date is required"),
  Position: z.string().trim().min(1, "Position is required"),
})

export type EmployeeSchema = z.infer<typeof employeeSchema>

const SEX_OPTIONS = [
  { value: "true", label: "Male" },
  { value: "false", label: "Female" },
]

function parseSex(val?: boolean | string): boolean {
  if (val === false) return false
  const lower = String(val ?? "").toLowerCase()
  if (lower === "false" || lower === "female") return false
  return true
}

function toDateInputValue(value?: string) {
  if (!value) return ""
  return value.split("T")[0] ?? ""
}

const MAX_DATE = new Date().toISOString().split("T")[0]

export function EmployeeForm({ openEmployee, setOpenEmployee, employee }: Props) {
  const { mutate: createEmployeeMutate, isPending: isCreating } = useCreateEmployee()
  const { mutate: updateEmployeeMutate, isPending: isUpdating } = useUpdateEmployee()
  const isSaving = isCreating || isUpdating
  const maxDate = MAX_DATE

  const form = useForm({
    defaultValues: {
      EmployeeName: employee?.EmployeeName ?? "",
      Sex: parseSex(employee?.Sex),
      DoB: toDateInputValue(employee?.DoB),
      Address: employee?.Address ?? "",
      NumberOfChildren: String(employee?.NumberOfChildren ?? "0"),
      HiredDate: toDateInputValue(employee?.HiredDate),
      Position: employee?.Position ?? "",
    },
    validators: {
      onSubmit: employeeSchema,
    },
    onSubmit: async ({ value }) => {
      if (employee) {
        updateEmployeeMutate(
          { id: employee.EmployeeId, request: value },
          {
            onSuccess: () => {
              toast.success("Employee updated successfully")
              setOpenEmployee(false)
              form.reset()
            },
            onError: (err) => {
              toast.error(getErrorMessage(err, "Failed to update employee"))
            },
          }
        )
      } else {
        createEmployeeMutate(value, {
          onSuccess: () => {
            toast.success("Employee created successfully")
            setOpenEmployee(false)
            form.reset()
          },
          onError: (err) => {
            toast.error(getErrorMessage(err, "Failed to create employee"))
          },
        })
      }
    },
  })

  useEffect(() => {
    if (openEmployee) {
      form.reset({
        EmployeeName: employee?.EmployeeName ?? "",
        Sex: parseSex(employee?.Sex),
        DoB: toDateInputValue(employee?.DoB),
        Address: employee?.Address ?? "",
        NumberOfChildren: String(employee?.NumberOfChildren ?? "0"),
        HiredDate: toDateInputValue(employee?.HiredDate),
        Position: employee?.Position ?? "",
      })
    }
  }, [openEmployee, employee, form])

  return (
    <Dialog open={openEmployee} onOpenChange={setOpenEmployee}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{employee ? "Edit employee" : "Add employee"}</DialogTitle>
          <DialogDescription>
            {employee
              ? "Update employee profile and position information."
              : "Create a new employee record."}
          </DialogDescription>
        </DialogHeader>

        <form
          id="employee-form"
          onSubmit={(e) => {
            e.preventDefault()
            form.handleSubmit()
          }}
        >
          <FieldGroup className="gap-4">
            <form.Field name="EmployeeName">
              {(field) => {
                const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid
                return (
                  <Field data-invalid={isInvalid}>
                    <FieldLabel htmlFor={field.name}>Employee Name</FieldLabel>
                    <Input
                      id={field.name}
                      name={field.name}
                      value={field.state.value}
                      onBlur={field.handleBlur}
                      onChange={(e) => field.handleChange(e.target.value)}
                      aria-invalid={isInvalid}
                      placeholder="Enter employee name"
                      disabled={isSaving}
                    />
                    {isInvalid && <FieldError errors={field.state.meta.errors} />}
                  </Field>
                )
              }}
            </form.Field>

            <div className="grid gap-4 sm:grid-cols-2">
              <form.Field name="Position">
                {(field) => {
                  const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid
                  return (
                    <Field data-invalid={isInvalid}>
                      <FieldLabel htmlFor={field.name}>Position</FieldLabel>
                      <Input
                        id={field.name}
                        name={field.name}
                        value={field.state.value}
                        onBlur={field.handleBlur}
                        onChange={(e) => field.handleChange(e.target.value)}
                        aria-invalid={isInvalid}
                        placeholder="e.g. Manager"
                        disabled={isSaving}
                      />
                      {isInvalid && <FieldError errors={field.state.meta.errors} />}
                    </Field>
                  )
                }}
              </form.Field>

              <form.Field name="Sex">
                {(field) => {
                  const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid
                  return (
                    <Field data-invalid={isInvalid}>
                      <FieldLabel htmlFor={field.name}>Sex</FieldLabel>
                      <Select
                        name={field.name}
                        value={String(field.state.value)}
                        onValueChange={(val) => field.handleChange(val === "true")}
                        items={SEX_OPTIONS}
                      >
                        <SelectTrigger
                          id={field.name}
                          aria-invalid={isInvalid}
                          className="w-full"
                          disabled={isSaving}
                        >
                          <SelectValue placeholder="Select sex" />
                        </SelectTrigger>
                        <SelectContent>
                          {SEX_OPTIONS.map((option) => (
                            <SelectItem key={option.value} value={option.value}>
                              {option.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      {isInvalid && <FieldError errors={field.state.meta.errors} />}
                    </Field>
                  )
                }}
              </form.Field>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <form.Field name="DoB">
                {(field) => {
                  const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid
                  return (
                    <Field data-invalid={isInvalid}>
                      <FieldLabel htmlFor={field.name}>Date of Birth</FieldLabel>
                      <Input
                        id={field.name}
                        name={field.name}
                        type="date"
                        value={field.state.value}
                        onBlur={field.handleBlur}
                        onChange={(e) => field.handleChange(e.target.value)}
                        max={maxDate}
                        aria-invalid={isInvalid}
                        disabled={isSaving}
                      />
                      {isInvalid && <FieldError errors={field.state.meta.errors} />}
                    </Field>
                  )
                }}
              </form.Field>

              <form.Field name="HiredDate">
                {(field) => {
                  const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid
                  return (
                    <Field data-invalid={isInvalid}>
                      <FieldLabel htmlFor={field.name}>Hired Date</FieldLabel>
                      <Input
                        id={field.name}
                        name={field.name}
                        type="date"
                        value={field.state.value}
                        onBlur={field.handleBlur}
                        onChange={(e) => field.handleChange(e.target.value)}
                        max={maxDate}
                        aria-invalid={isInvalid}
                        disabled={isSaving}
                      />
                      {isInvalid && <FieldError errors={field.state.meta.errors} />}
                    </Field>
                  )
                }}
              </form.Field>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <form.Field name="Address">
                {(field) => {
                  const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid
                  return (
                    <Field data-invalid={isInvalid} className="sm:col-span-2">
                      <FieldLabel htmlFor={field.name}>Address</FieldLabel>
                      <Input
                        id={field.name}
                        name={field.name}
                        value={field.state.value}
                        onBlur={field.handleBlur}
                        onChange={(e) => field.handleChange(e.target.value)}
                        aria-invalid={isInvalid}
                        placeholder="Enter address"
                        disabled={isSaving}
                      />
                      {isInvalid && <FieldError errors={field.state.meta.errors} />}
                    </Field>
                  )
                }}
              </form.Field>

              <form.Field name="NumberOfChildren">
                {(field) => {
                  const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid
                  return (
                    <Field data-invalid={isInvalid}>
                      <FieldLabel htmlFor={field.name}>Children</FieldLabel>
                      <Input
                        id={field.name}
                        name={field.name}
                        value={field.state.value}
                        onBlur={field.handleBlur}
                        onChange={(e) => field.handleChange(e.target.value)}
                        aria-invalid={isInvalid}
                        placeholder="0"
                        disabled={isSaving}
                      />
                      {isInvalid && <FieldError errors={field.state.meta.errors} />}
                    </Field>
                  )
                }}
              </form.Field>
            </div>
          </FieldGroup>
        </form>

        <DialogFooter>
          <DialogClose render={<Button variant="outline" disabled={isSaving} />}>
            Cancel
          </DialogClose>
          <Button type="submit" form="employee-form" disabled={isSaving}>
            {isSaving && <Spinner className="mr-2 size-4" />}
            {employee ? "Save changes" : "Add employee"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default EmployeeForm
