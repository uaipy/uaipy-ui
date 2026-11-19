import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useSession } from '../lib/session'

/** Redireciona para /login quando não há sessão (ou ela expirou com 401). */
export function RequireAuth() {
  const session = useSession()
  const location = useLocation()
  if (!session) return <Navigate to="/login" replace state={{ from: location.pathname }} />
  return <Outlet />
}
