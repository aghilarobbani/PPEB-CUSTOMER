import { Navigate, Outlet, useLocation } from 'react-router'
import { useAuth } from '../../hooks/useAuth'
import { safeRedirectPath } from '../../lib/auth-redirect'

/**
 * Halaman khusus tamu (masuk, daftar, lupa password). Orang tua yang sudah login diarahkan ke
 * halaman yang tadi dituju (jika ada) atau ke beranda.
 */
export function GuestOnly() {
  const { isLoggedIn, isLoading } = useAuth()
  const location = useLocation()
  if (isLoading) return null
  if (isLoggedIn) {
    return <Navigate to={safeRedirectPath((location.state as { from?: unknown } | null)?.from)} replace />
  }
  return <Outlet />
}

/** Halaman yang butuh login: tamu diarahkan ke /masuk, lalu dikembalikan ke halaman ini setelah login. */
export function RequireAuth() {
  const { isLoggedIn, isLoading } = useAuth()
  const location = useLocation()
  if (isLoading) return null
  if (!isLoggedIn) {
    return <Navigate to="/masuk" replace state={{ from: location.pathname + location.search + location.hash }} />
  }
  return <Outlet />
}
