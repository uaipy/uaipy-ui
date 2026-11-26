import { useState } from 'react'

import { devices, projects } from './data'
import { DevicesPanel } from './components/DevicesPanel'
import { HomeHeader } from './components/HomeHeader'
import { HomeSidebar } from './components/HomeSidebar'
import { MetricCards } from './components/MetricCards'
import { ProjectsPanel } from './components/ProjectsPanel'
import { ReadingsPanel } from './components/ReadingsPanel'
import './home.css'

export function HomePage() {
  const [alertVisible, setAlertVisible] = useState(true)
  const [selectedProject, setSelectedProject] = useState('')
  const [projectFilter, setProjectFilter] = useState('')
  const [selectedDevice, setSelectedDevice] = useState('')
  const [menuOpen, setMenuOpen] = useState(false)

  const goToSection = (section: string) => {
    document.getElementById(section)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
  const selectProject = (name: string) => {
    setSelectedProject(name)
    goToSection('leituras')
  }
  const diagnoseDevice = () => {
    setSelectedDevice('Experimental 01')
    goToSection('dispositivos')
  }

  return (
    <div className="home-page">
      <a className="home-skip" href="#home-main">
        Pular para o conteúdo
      </a>
      <HomeSidebar menuOpen={menuOpen} onCloseMenu={() => setMenuOpen(false)} />
      <main id="home-main" className="home-main">
        <HomeHeader
          alertVisible={alertVisible}
          menuOpen={menuOpen}
          onToggleMenu={() => setMenuOpen((open) => !open)}
          onDismissAlert={() => setAlertVisible(false)}
          onDiagnose={diagnoseDevice}
        />
        <div className="home-content">
          <MetricCards onCheckConnection={diagnoseDevice} />
          <div className="home-columns">
            <div className="home-left-column">
              <ReadingsPanel project={selectedProject} onProjectChange={setSelectedProject} />
              <ProjectsPanel
                projects={projects}
                filter={projectFilter}
                onFilterChange={setProjectFilter}
                onSelectProject={selectProject}
              />
            </div>
            <DevicesPanel
              devices={devices}
              selectedDevice={selectedDevice}
              onSelectDevice={setSelectedDevice}
              onCloseDetails={() => setSelectedDevice('')}
            />
          </div>
        </div>
      </main>
    </div>
  )
}
