import { Navigate, Outlet } from 'react-router-dom'
import { useSession } from '../lib/session'

/** Rotas de gestão (projetos, dispositivos, relatórios) são só de cientistas. */
export function ScientistOnly() {
  const session = useSession()
  if (session?.user.role === 'enthusiast') return <Navigate to="/" replace />
  return <Outlet />
}
