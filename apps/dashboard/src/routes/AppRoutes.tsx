import { lazy, Suspense } from 'react'
import { Route, Routes } from 'react-router-dom'
import { AuthPage } from '../pages/auth/AuthPage'
import { HomePage } from '../pages/home/HomePage'
import { NotFoundPage } from '../pages/not-found/NotFoundPage'
import { RequireAuth } from './RequireAuth'
import { ScientistOnly } from './ScientistOnly'

const ProjectsPage = lazy(() =>
  import('../pages/projects/ProjectsPage').then((module) => ({ default: module.ProjectsPage })),
)
const DevicesPage = lazy(() =>
  import('../pages/devices/DevicesPage').then((module) => ({ default: module.DevicesPage })),
)
const ReportsPage = lazy(() =>
  import('../pages/reports/ReportsPage').then((module) => ({ default: module.ReportsPage })),
)
const SettingsPage = lazy(() =>
  import('../pages/settings/SettingsPage').then((module) => ({ default: module.SettingsPage })),
)

export function AppRoutes() {
  return (
    <Suspense
      fallback={
        <div className="dashboard-loading" role="status">
          Carregando página…
        </div>
      }
    >
      <Routes>
        <Route element={<RequireAuth />}>
          <Route path="/" element={<HomePage />} />
          <Route element={<ScientistOnly />}>
            <Route path="/projetos" element={<ProjectsPage />} />
            <Route path="/dispositivos" element={<DevicesPage />} />
            <Route path="/relatorios" element={<ReportsPage />} />
          </Route>
          <Route path="/configuracoes" element={<SettingsPage />} />
        </Route>
        <Route path="/login" element={<AuthPage mode="login" />} />
        <Route path="/cadastro" element={<AuthPage mode="register" />} />
        <Route path="/validar-codigo" element={<AuthPage mode="code" />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  )
}
