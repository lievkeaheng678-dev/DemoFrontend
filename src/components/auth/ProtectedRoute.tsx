import { Navigate, Outlet, useLocation } from "react-router-dom"
import { getAccessToken } from "@/utils/tokenStorage"

export function ProtectedRoute() {
  const location = useLocation()
  const token = getAccessToken()

  if (!token) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  return <Outlet />
}

export function PublicOnlyRoute() {
  const token = getAccessToken()

  if (token) {
    return <Navigate to="/admin" replace />
  }

  return <Outlet />
}
