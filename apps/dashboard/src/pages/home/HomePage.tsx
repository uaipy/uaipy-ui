import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'

import { QueryError } from '../../components/dashboard/QueryError'
import { useDevices, useProjects } from '../../hooks/use-resources'
import { formatRelative, lastSeen } from '../../lib/format'
import { useSession } from '../../lib/session'
import { EnthusiastHome } from './EnthusiastHome'
import { DevicesPanel } from './components/DevicesPanel'
import { HomeHeader, type HomeAlert } from './components/HomeHeader'
import { HomeSidebar } from './components/HomeSidebar'
import { MetricCards } from './components/MetricCards'
import { ProjectsPanel } from './components/ProjectsPanel'
import { ReadingsPanel } from './components/ReadingsPanel'
import './home.css'

export function HomePage() {
  const session = useSession()
  return session?.user.role === 'enthusiast' ? <EnthusiastHome /> : <ScientistHome />
}

function ScientistHome() {
  const navigate = useNavigate()
  const session = useSession()
  const projects = useProjects()
  const devices = useDevices()
  const [alertDismissed, setAlertDismissed] = useState(false)
  const [selectedProject, setSelectedProject] = useState('')
  const [projectFilter, setProjectFilter] = useState('')
  const [menuOpen, setMenuOpen] = useState(false)

  const projectList = useMemo(() => projects.data?.projects ?? [], [projects.data])
  const deviceList = useMemo(() => devices.data ?? [], [devices.data])
  const projectNames = useMemo(
    () => new Map(projectList.map((project) => [project.id, project.name])),
    [projectList],
  )
  const recentProjects = useMemo(
    () => [...projectList].sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt)),
    [projectList],
  )
  const recentDevices = useMemo(
    () =>
      [...deviceList]
        .sort(
          (a, b) => Date.parse(lastSeen(b) ?? b.createdAt) - Date.parse(lastSeen(a) ?? a.createdAt),
        )
        .slice(0, 4),
    [deviceList],
  )
  const offlineDevices = deviceList.filter((device) => device.status !== 'online')
  const online = deviceList.length - offlineDevices.length
  // Projeto do gráfico: o escolhido ou, por padrão, o atualizado mais recentemente.
  const readingsProject = selectedProject || recentProjects[0]?.id || ''

  const firstOffline = offlineDevices[0]
  const alert: HomeAlert | null =
    firstOffline && !alertDismissed
      ? {
          title:
            offlineDevices.length === 1
              ? '1 dispositivo sem conexão'
              : `${offlineDevices.length} dispositivos sem conexão`,
          detail: `${firstOffline.name} · ${projectNames.get(firstOffline.projectId) ?? 'Sem projeto'} · ${lastSeen(firstOffline) ? `última leitura ${formatRelative(lastSeen(firstOffline)!)}` : 'nunca enviou leituras'}`,
        }
      : null

  const goToSection = (section: string) => {
    document.getElementById(section)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
  const diagnose = () => {
    if (firstOffline) navigate(`/dispositivos?projectId=${firstOffline.projectId}`)
  }

  return (
    <div className="home-page">
      <a className="home-skip" href="#home-main">
        Pular para o conteúdo
      </a>
      <HomeSidebar menuOpen={menuOpen} onCloseMenu={() => setMenuOpen(false)} />
      <main id="home-main" className="home-main">
        <HomeHeader
          userName={session?.user.name ?? ''}
          projects={projectList.length}
          online={online}
          offline={offlineDevices.length}
          alert={alert}
          menuOpen={menuOpen}
          onToggleMenu={() => setMenuOpen((open) => !open)}
          onDismissAlert={() => setAlertDismissed(true)}
          onDiagnose={diagnose}
        />
        <div className="home-content">
          {projects.isError ? (
            <QueryError error={projects.error} onRetry={() => projects.refetch()} />
          ) : (
            <>
              <MetricCards
                projects={projectList.length}
                online={online}
                offline={offlineDevices.length}
                onCheckConnection={diagnose}
              />
              <div className="home-columns">
                <div className="home-left-column">
                  <ReadingsPanel
                    projects={recentProjects}
                    projectId={readingsProject}
                    onProjectChange={setSelectedProject}
                  />
                  <ProjectsPanel
                    projects={recentProjects}
                    isLoading={projects.isPending}
                    filter={projectFilter}
                    onFilterChange={setProjectFilter}
                    onSelectProject={(projectId) => {
                      setSelectedProject(projectId)
                      goToSection('leituras')
                    }}
                    onViewAll={() => navigate('/projetos')}
                  />
                </div>
                <DevicesPanel
                  devices={recentDevices}
                  projectNames={projectNames}
                  isLoading={devices.isPending}
                  onOpenDevice={(device) => navigate(`/dispositivos?projectId=${device.projectId}`)}
                />
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  )
}
