import { useState } from "react"
import { useLocation, useNavigate } from "react-router-dom"
import { useForm } from "@tanstack/react-form"
import { LayersIcon, ShieldCheckIcon, BarChart3Icon, DatabaseIcon } from "lucide-react"
import { toast } from "sonner"
import * as z from "zod"
import { cn } from "cn"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Spinner } from "@/components/ui/spinner"
import { useAuthLogin } from "@/hooks/useAuth"
import { getErrorMessage } from "@/services/lib/axios"
import { setAccessToken } from "@/utils/tokenStorage"

const loginSchema = z.object({
  email: z.string().trim().min(1, "Email is required").email("Enter a valid email address"),
  password: z.string().min(1, "Password is required"),
})

export function LoginForm({
  className,
  ...props
}: React.ComponentProps<"div">) {
  const [error, setError] = useState("")
  const { mutate: loginMutate, isPending } = useAuthLogin()
  const navigate = useNavigate()
  const location = useLocation()

  const from =
    (location.state as { from?: { pathname?: string } } | null)?.from?.pathname || "/admin"

  const form = useForm({
    defaultValues: {
      email: "",
      password: "",
    },
    validators: {
      onSubmit: loginSchema,
    },
    onSubmit: async ({ value }) => {
      setError("")
      loginMutate(
        { request: value },
        {
          onSuccess: (res) => {
            if (res?.data && typeof res.data === "string") {
              setAccessToken(res.data)
              toast.success("Welcome back!")
              navigate(from, { replace: true })
            } else {
              const msg = res?.message || "Invalid login response from server."
              setError(msg)
              toast.error(msg)
            }
          },
          onError: (err) => {
            const msg = getErrorMessage(err, "Invalid email or password.")
            setError(msg)
            toast.error(msg)
          },
        }
      )
    },
  })

  return (
    <div className={cn("flex flex-col gap-6", className)} {...props}>
      <Card className="overflow-hidden border shadow-lg p-0">
        <CardContent className="grid p-0 md:grid-cols-2">
          <form
            className="flex flex-col justify-center p-6 sm:p-8 md:p-10"
            id="login-form"
            onSubmit={(e) => {
              e.preventDefault()
              form.handleSubmit()
            }}
          >
            <FieldGroup className="gap-5">
              <div className="flex flex-col gap-2">
                <div className="mb-1 flex items-center gap-2 md:hidden">
                  <div className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                    <LayersIcon className="size-4" />
                  </div>
                  <span className="font-semibold tracking-tight">Admin Console</span>
                </div>
                <h1 className="text-2xl font-semibold tracking-tight">Sign in</h1>
                <p className="text-sm text-muted-foreground">
                  Enter your credentials to access your management dashboard.
                </p>
              </div>

              <form.Field name="email">
                {(field) => {
                  const isInvalid =
                    field.state.meta.isTouched && !field.state.meta.isValid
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
                        placeholder="you@company.com"
                        autoComplete="email"
                        disabled={isPending}
                      />
                      {isInvalid && <FieldError errors={field.state.meta.errors} />}
                    </Field>
                  )
                }}
              </form.Field>

              <form.Field name="password">
                {(field) => {
                  const isInvalid =
                    field.state.meta.isTouched && !field.state.meta.isValid
                  return (
                    <Field data-invalid={isInvalid}>
                      <FieldLabel htmlFor={field.name}>Password</FieldLabel>
                      <Input
                        id={field.name}
                        name={field.name}
                        type="password"
                        value={field.state.value}
                        onBlur={field.handleBlur}
                        onChange={(e) => field.handleChange(e.target.value)}
                        aria-invalid={isInvalid}
                        placeholder="Enter your password"
                        autoComplete="current-password"
                        disabled={isPending}
                      />
                      {isInvalid && <FieldError errors={field.state.meta.errors} />}
                    </Field>
                  )
                }}
              </form.Field>

              {error && (
                <div
                  role="alert"
                  className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
                >
                  {error}
                </div>
              )}

              <Button type="submit" disabled={isPending} className="w-full">
                {isPending && <Spinner className="mr-2 size-4" />}
                {isPending ? "Signing in…" : "Sign in"}
              </Button>
            </FieldGroup>
          </form>

          <div className="relative hidden flex-col justify-between bg-primary p-10 text-primary-foreground md:flex">
            <div className="flex items-center gap-2.5">
              <div className="flex size-9 items-center justify-center rounded-lg bg-primary-foreground/15 backdrop-blur-xs">
                <LayersIcon className="size-5" />
              </div>
              <div>
                <p className="font-semibold tracking-tight leading-none">Admin Console</p>
                <p className="mt-1 text-xs text-primary-foreground/75">Management Suite</p>
              </div>
            </div>

            <div className="space-y-5">
              <h2 className="text-2xl font-semibold leading-snug tracking-tight">
                Manage customers, teams, and inventory from one workspace.
              </h2>
              <ul className="space-y-3 text-sm text-primary-foreground/85">
                <li className="flex items-center gap-2.5">
                  <ShieldCheckIcon className="size-4 shrink-0" />
                  <span>Token-authenticated API integration</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <DatabaseIcon className="size-4 shrink-0" />
                  <span>Live paginated CRUD management</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <BarChart3Icon className="size-4 shrink-0" />
                  <span>Real-time operational insights</span>
                </li>
              </ul>
            </div>

            <p className="text-xs text-primary-foreground/65">
              Connected to your existing backend API.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
