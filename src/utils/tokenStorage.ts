const ACCESS_TOKEN_KEY = "accessToken"

export interface DecodedTokenUser {
  name: string
  email: string
  role?: string
}

export const setAccessToken = (token: string) => {
  localStorage.setItem(ACCESS_TOKEN_KEY, token)
}

export const getAccessToken = (): string | null => {
  return localStorage.getItem(ACCESS_TOKEN_KEY)
}

export const removeAccessToken = () => {
  localStorage.removeItem(ACCESS_TOKEN_KEY)
}

/**
 * Safely reads non-sensitive display claims (name/email/role) from a JWT payload
 * if the backend token happens to be a standard JWT. Falls back cleanly if not.
 */
export const getTokenUser = (): DecodedTokenUser | null => {
  const token = getAccessToken()
  if (!token) return null

  const parts = token.split(".")
  if (parts.length !== 3) return null

  try {
    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/")
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split("")
        .map((c) => `%${`00${c.charCodeAt(0).toString(16)}`.slice(-2)}`)
        .join("")
    )
    const payload = JSON.parse(jsonPayload) as Record<string, unknown>
    const email =
      typeof payload.email === "string"
        ? payload.email
        : typeof payload.sub === "string"
          ? payload.sub
          : ""
    const name =
      typeof payload.name === "string"
        ? payload.name
        : [payload.firstName, payload.lastName].filter(Boolean).join(" ") ||
          (email ? email.split("@")[0] : "Administrator")
    const role = typeof payload.role === "string" ? payload.role : undefined

    return {
      name,
      email: email || "Authenticated session",
      role,
    }
  } catch {
    return null
  }
}
