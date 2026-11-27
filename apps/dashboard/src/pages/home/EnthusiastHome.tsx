import { lazy, Suspense, useEffect, useMemo, useState } from 'react'
import {
  Activity,
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  CircleCheck,
  Cpu,
  FlaskConical,
  Folder,
  Gauge,
  Globe,
  Radio,
  X,
} from 'lucide-react'
import { Button, Typography } from '@uaipy/ui'

import { ChartVariantToggle } from '../../components/dashboard/ChartVariantToggle'
import { QueryError } from '../../components/dashboard/QueryError'
import type { ChartVariant } from '../../components/dashboard/SeriesChart'
import { usePublicProjects } from '../../hooks/use-resources'
import { deviceStatusView, formatAgo, formatRelative } from '../../lib/format'
import { publicSensors, summarizeProject } from '../../lib/public-data'
import { formatValue, trendLabel } from '../../lib/readings'
import { HIGHLIGHT_PRIORITY, sensorInfo } from '../../lib/sensor-labels'
import { useSession } from '../../lib/session'
import { HomeHeader } from './components/HomeHeader'
import { HomeIcon } from './components/HomeIcon'
import { HomeSidebar } from './components/HomeSidebar'
import { DataJourney, ImpactCard } from './components/EnthusiastStory'
import { ProjectCard } from './components/ProjectCard'

const SeriesChart = lazy(() =>
  import('../../components/dashboard/SeriesChart').then((module) => ({
    default: module.SeriesChart,
  })),
)

const plural = (count: number, one: string, many: string) => `${count} ${count === 1 ? one : many}`
const syncTime = new Intl.DateTimeFormat('pt-BR', { timeStyle: 'medium' })
const SENSOR_PREVIEW = 8

/** Re-renderiza periodicamente para os textos "há X min" não congelarem na tela. */
function useTick(ms: number) {
  const [, setTick] = useState(0)
  useEffect(() => {
    const id = window.setInterval(() => setTick((tick) => tick + 1), ms)
    return () => window.clearInterval(id)
  }, [ms])
}
const trendIcon = { up: ArrowUpRight, down: ArrowDownRight, stable: ArrowRight } as const

/** Home das contas entusiasta: explora os projetos públicos da comunidade. */
export function EnthusiastHome() {
  const session = useSession()
  const query = usePublicProjects()
  const [menuOpen, setMenuOpen] = useState(false)
  const [selected, setSelected] = useState('')
  const [variant, setVariant] = useState<ChartVariant>('line')
  const [showAllSensors, setShowAllSensors] = useState(false)
  // '' = destaques; 'all' = todos; senão, id do sensor em foco no gráfico.
  const [chartFocus, setChartFocus] = useState('')
  useTick(15_000)

  const projects = useMemo(() => query.data?.projects ?? [], [query.data])
  const summaries = useMemo(
    () =>
      projects
        .map(summarizeProject)
        .sort((a, b) => Date.parse(b.updatedAt ?? '0') - Date.parse(a.updatedAt ?? '0')),
    [projects],
  )
  const projectId = selected || summaries[0]?.id || ''
  const project = projects.find((item) => item.projectId === projectId)
  // Nomes em português e estação meteorológica (temperatura, umidade, solo, chuva) primeiro.
  const sensors = useMemo(
    () =>
      (project ? publicSensors(project) : [])
        .map((sensor) => {
          const info = sensorInfo(sensor.series.actor.name)
          return {
            ...sensor,
            info,
            rawName: sensor.series.actor.name,
            series: { ...sensor.series, actor: { ...sensor.series.actor, name: info.label } },
          }
        })
        .sort((a, b) => a.info.priority - b.info.priority),
    [project],
  )
  const withReadings = useMemo(
    () => sensors.filter((sensor) => sensor.series.readings.length > 0),
    [sensors],
  )
  const highlights = useMemo(
    () => withReadings.filter((sensor) => sensor.info.priority <= HIGHLIGHT_PRIORITY),
    [withReadings],
  )
  const focused = withReadings.find((sensor) => sensor.series.actor.id === chartFocus)
  // Memoizado: o gráfico só é recriado quando os dados ou o filtro mudam (não a cada tick).
  const series = useMemo(() => {
    const chosen = focused
      ? [focused]
      : chartFocus === 'all' || highlights.length === 0
        ? withReadings
        : highlights
    return chosen.map((sensor) => sensor.series)
  }, [focused, chartFocus, highlights, withReadings])
  const focusSensor = (id: string) => {
    setChartFocus(id)
    document.getElementById('leituras')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
  const devices = useMemo(() => {
    const unique = new Map(sensors.map(({ series: item }) => [item.device.id, item.device]))
    return Array.from(unique.values())
  }, [sensors])

  const totals = summaries.reduce(
    (acc, item) => ({
      devices: acc.devices + item.devices,
      online: acc.online + item.online,
      sensors: acc.sensors + item.sensors,
      readings: acc.readings + item.readings,
    }),
    { devices: 0, online: 0, sensors: 0, readings: 0 },
  )
  const lastUpdate = summaries[0]?.updatedAt

  const selectProject = (id: string) => {
    setSelected(id)
    setChartFocus('')
    document.getElementById('leituras')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <div className="home-page home-page-enthusiast">
      <a className="home-skip" href="#home-main">
        Pular para o conteúdo
      </a>
      <HomeSidebar menuOpen={menuOpen} onCloseMenu={() => setMenuOpen(false)} />
      <main id="home-main" className="home-main">
        <HomeHeader
          userName={session?.user.name ?? ''}
          projects={summaries.length}
          online={totals.online}
          offline={totals.devices - totals.online}
          alert={null}
          menuOpen={menuOpen}
          onToggleMenu={() => setMenuOpen((open) => !open)}
          onDismissAlert={() => undefined}
          onDiagnose={() => undefined}
          subtitle="Explore em tempo real os dados dos projetos públicos da comunidade UAI.py"
          badges={
            <div className="home-summary-badges" aria-label="Resumo">
              <span className="success">
                {plural(summaries.length, 'projeto público', 'projetos públicos')}
              </span>
              <span className="info">
                {plural(totals.sensors, 'sensor transmitindo', 'sensores transmitindo')}
              </span>
              {lastUpdate && (
                <span className="neutral">Última leitura {formatRelative(lastUpdate)}</span>
              )}
              {query.dataUpdatedAt > 0 && (
                <span className="neutral" title="Horário da última consulta à API">
                  Sincronizado às {syncTime.format(query.dataUpdatedAt)}
                </span>
              )}
            </div>
          }
        />
        <div className="home-content">
          {query.isError ? (
            <QueryError error={query.error} onRetry={() => query.refetch()} />
          ) : (
            <>
              <section className="home-metrics" aria-label="Indicadores da comunidade">
                <MetricCard
                  tone="green"
                  icon={Globe}
                  title="Projetos públicos"
                  value={summaries.length}
                  badge={{ tone: 'info', label: 'Abertos à comunidade' }}
                />
                <MetricCard
                  tone="blue"
                  icon={Cpu}
                  title="Dispositivos ativos"
                  value={totals.online}
                  badge={{ tone: 'success', label: 'Online' }}
                  note={`de ${totals.devices} dispositivos`}
                />
                <MetricCard
                  tone="purple"
                  icon={Activity}
                  title="Leituras recentes"
                  value={totals.readings}
                  badge={{ tone: 'info', label: plural(totals.sensors, 'sensor', 'sensores') }}
                  note="nas últimas medições"
                />
              </section>

              <DataJourney lastUpdate={lastUpdate} />

              <div className="home-columns">
                <div className="home-left-column">
                  <section
                    id="leituras"
                    className="home-panel home-readings"
                    aria-labelledby="readings-heading"
                  >
                    <div className="home-panel-heading">
                      <div>
                        <Typography as="h2" size="xl" id="readings-heading">
                          Leituras ao vivo
                        </Typography>
                        <p>
                          {project
                            ? `${project.projectName} · ${devices.map((device) => `${device.name}: ${deviceStatusView[device.status].label.toLowerCase()}`).join(' · ')}`
                            : 'Escolha um projeto público para acompanhar'}
                        </p>
                      </div>
                      <label className="home-select-label">
                        Projeto público
                        <select
                          id="home-project-select"
                          value={projectId}
                          onChange={(event) => {
                            setSelected(event.target.value)
                            setChartFocus('')
                          }}
                          disabled={!summaries.length}
                        >
                          {summaries.length === 0 && <option value="">Nenhum projeto</option>}
                          {summaries.map((item) => (
                            <option key={item.id} value={item.id}>
                              {item.name}
                            </option>
                          ))}
                        </select>
                        <ChevronDown className="home-select-chevron" aria-hidden="true" />
                      </label>
                    </div>
                    {query.isPending ? (
                      <div className="home-chart" role="status">
                        Carregando dados públicos…
                      </div>
                    ) : series.length === 0 ? (
                      <div className="home-empty">
                        <span className="home-empty-icon">
                          <HomeIcon icon={Radio} />
                        </span>
                        <strong>Nenhuma leitura pública no momento</strong>
                        <p>
                          Assim que um projeto público enviar dados, as leituras aparecem aqui
                          automaticamente.
                        </p>
                      </div>
                    ) : (
                      <Suspense
                        fallback={
                          <div className="home-chart" role="status">
                            Carregando gráfico…
                          </div>
                        }
                      >
                        <div className="chart-toolbar enthusiast-chart-toolbar">
                          {focused ? (
                            <span className="enthusiast-chip is-active">
                              {focused.info.label}
                              <button
                                type="button"
                                aria-label="Voltar aos destaques"
                                onClick={() => setChartFocus('')}
                              >
                                <X aria-hidden="true" size={14} />
                              </button>
                            </span>
                          ) : (
                            highlights.length > 0 &&
                            highlights.length < withReadings.length && (
                              <div
                                className="enthusiast-chips"
                                role="group"
                                aria-label="Sensores no gráfico"
                              >
                                <button
                                  type="button"
                                  className={
                                    chartFocus === ''
                                      ? 'enthusiast-chip is-active'
                                      : 'enthusiast-chip'
                                  }
                                  aria-pressed={chartFocus === ''}
                                  onClick={() => setChartFocus('')}
                                >
                                  Estação meteorológica
                                </button>
                                <button
                                  type="button"
                                  className={
                                    chartFocus === 'all'
                                      ? 'enthusiast-chip is-active'
                                      : 'enthusiast-chip'
                                  }
                                  aria-pressed={chartFocus === 'all'}
                                  onClick={() => setChartFocus('all')}
                                >
                                  Todos ({withReadings.length})
                                </button>
                              </div>
                            )
                          )}
                          <ChartVariantToggle value={variant} onChange={setVariant} />
                        </div>
                        <SeriesChart
                          series={series}
                          variant={variant}
                          height={300}
                          className="home-chart"
                          label={`Gráfico das leituras recentes de ${project?.projectName ?? ''}`}
                        />
                      </Suspense>
                    )}
                  </section>

                  {sensors.length > 0 && (
                    <section
                      className="home-panel enthusiast-sensors"
                      aria-labelledby="sensors-heading"
                    >
                      <div className="home-panel-heading">
                        <div>
                          <Typography as="h2" size="xl" id="sensors-heading">
                            Sensores do projeto
                          </Typography>
                          <p>
                            Último valor de cada um dos{' '}
                            {plural(sensors.length, 'sensor', 'sensores')} · clique para ver no
                            gráfico
                          </p>
                        </div>
                      </div>
                      <ul className="enthusiast-sensor-grid">
                        {(showAllSensors ? sensors : sensors.slice(0, SENSOR_PREVIEW)).map(
                          ({ series: item, stats, info, rawName }) => {
                            const unit = item.actor.unit_of_measurement
                            return (
                              <li key={item.actor.id}>
                                <button
                                  type="button"
                                  className={
                                    item.actor.id === chartFocus
                                      ? 'enthusiast-sensor is-active'
                                      : 'enthusiast-sensor'
                                  }
                                  disabled={!stats}
                                  onClick={() => focusSensor(item.actor.id)}
                                  aria-label={`Ver ${info.label} no gráfico`}
                                >
                                  <div className="enthusiast-sensor-top">
                                    <span className="enthusiast-sensor-name" title={rawName}>
                                      {info.label}
                                    </span>
                                  </div>
                                  <strong className="enthusiast-sensor-value">
                                    {stats ? formatValue(stats.last, unit) : '—'}
                                  </strong>
                                  {stats ? (
                                    <>
                                      <span className={`enthusiast-trend ${stats.trend}`}>
                                        <HomeIcon icon={trendIcon[stats.trend]} />
                                        {trendLabel[stats.trend]}
                                      </span>
                                      <dl className="enthusiast-sensor-range">
                                        <div>
                                          <dt>Mín</dt>
                                          <dd>{formatValue(stats.min, unit)}</dd>
                                        </div>
                                        <div>
                                          <dt>Média</dt>
                                          <dd>{formatValue(stats.avg, unit)}</dd>
                                        </div>
                                        <div>
                                          <dt>Máx</dt>
                                          <dd>{formatValue(stats.max, unit)}</dd>
                                        </div>
                                      </dl>
                                    </>
                                  ) : (
                                    <span className="enthusiast-sensor-meta">
                                      Sem leituras ainda
                                    </span>
                                  )}
                                  <span className="enthusiast-sensor-meta">
                                    {info.hint ? `${info.hint} · ` : ''}
                                    {stats ? formatRelative(stats.updatedAt) : item.device.name}
                                  </span>
                                </button>
                              </li>
                            )
                          },
                        )}
                      </ul>
                      {sensors.length > SENSOR_PREVIEW && (
                        <Button
                          type="button"
                          variant="ghost"
                          className="enthusiast-sensors-toggle"
                          aria-expanded={showAllSensors}
                          onClick={() => setShowAllSensors((open) => !open)}
                        >
                          {showAllSensors
                            ? 'Mostrar menos'
                            : `Ver todos os ${sensors.length} sensores`}
                        </Button>
                      )}
                    </section>
                  )}
                </div>

                <div className="enthusiast-right-column">
                  <section
                    id="projetos"
                    className="home-panel home-projects enthusiast-projects"
                    aria-labelledby="projects-heading"
                  >
                    <div className="home-panel-heading">
                      <div>
                        <Typography as="h2" size="xl" id="projects-heading">
                          Projetos da comunidade
                        </Typography>
                        <p>Clique em um projeto para ver as leituras</p>
                      </div>
                    </div>
                    <div className="home-project-list">
                      {query.isPending ? (
                        <p role="status">Carregando projetos…</p>
                      ) : summaries.length ? (
                        summaries.map((item) => (
                          <div
                            key={item.id}
                            className={
                              item.id === projectId
                                ? 'enthusiast-project is-active'
                                : 'enthusiast-project'
                            }
                          >
                            <ProjectCard
                              name={item.name}
                              activity={item.updatedAt ? formatAgo(item.updatedAt) : 'Ver'}
                              meta={[
                                {
                                  label: 'DISPOSITIVOS',
                                  icon: Cpu,
                                  value: `${item.online}/${item.devices} online`,
                                },
                                { label: 'SENSORES', icon: Gauge, value: String(item.sensors) },
                                {
                                  label: 'LEITURAS',
                                  icon: CircleCheck,
                                  value: String(item.readings),
                                },
                              ]}
                              onSelect={() => selectProject(item.id)}
                            />
                          </div>
                        ))
                      ) : (
                        <p className="home-filter-empty">
                          Nenhum projeto público com leituras no momento.
                        </p>
                      )}
                    </div>
                  </section>

                  <ImpactCard />

                  <aside className="home-panel enthusiast-cta" aria-labelledby="cta-heading">
                    <span className="home-metric-icon blue">
                      <HomeIcon icon={FlaskConical} />
                    </span>
                    <Typography as="h2" size="xl" id="cta-heading">
                      Quer publicar seus próprios dados?
                    </Typography>
                    <p>
                      Contas de <strong>cientista</strong> cadastram projetos, conectam dispositivos
                      e geram relatórios completos. Fale com a equipe UAI.py para montar o seu.
                    </p>
                    <a
                      className="enthusiast-cta-link"
                      href="https://uaipy.com.br/#contato"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Falar com a equipe <HomeIcon icon={ArrowRight} />
                    </a>
                  </aside>
                </div>
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  )
}

interface MetricCardProps {
  tone: 'green' | 'blue' | 'purple'
  icon: typeof Folder
  title: string
  value: number
  badge: { tone: 'success' | 'info'; label: string }
  note?: string
}

function MetricCard({ tone, icon, title, value, badge, note }: MetricCardProps) {
  return (
    <article className="home-metric">
      <div className="home-metric-top">
        <span className={`home-metric-icon ${tone}`}>
          <HomeIcon icon={icon} />
        </span>
        <Typography as="h2" size="xl">
          {title}
        </Typography>
      </div>
      <strong>{new Intl.NumberFormat('pt-BR').format(value)}</strong>
      <div className="home-metric-bottom">
        <span className={badge.tone}>
          <CircleCheck aria-hidden="true" size={12} />
          {badge.label}
        </span>
        {note && <span>{note}</span>}
      </div>
    </article>
  )
}
