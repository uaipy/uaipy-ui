import { useMemo, useState } from 'react'
import { ArrowDown, ArrowRight, ArrowUp, Cpu, Folder, Inbox, Radio, Tag } from 'lucide-react'
import type { PublicActor } from '../../entities/public-data'
import { usePublicData } from '../../hooks/use-public-data'
import {
  chartPoints,
  formatNumber,
  formatRelative,
  formatTime,
  niceTicks,
  readingStats,
  sampleProjects,
  selectableDevices,
} from '../../lib/readings'

const PLOT_WIDTH = 1000
const PLOT_HEIGHT = 300

const deviceTypeLabel = { sensor: 'Sensor', actuator: 'Atuador', gateway: 'Gateway' } as const
const statusLabel = { online: 'Online', offline: 'Sem conexão', error: 'Com erro' } as const
const trend = {
  up: { label: 'Aumento', icon: ArrowUp },
  down: { label: 'Queda', icon: ArrowDown },
  stable: { label: 'Estável', icon: ArrowRight },
} as const

/** "40ºC", "60%", "3 V": unidade colada quando é grau ou porcentagem. */
function withUnit(value: number, unit: string) {
  const number = formatNumber(value)
  return /^(°|º|%)/.test(unit) ? `${number}${unit}` : `${number} ${unit}`
}

export function DemoSection() {
  const { data, error, isLoading } = usePublicData()
  const liveOptions = useMemo(() => selectableDevices(data?.projects ?? []), [data])
  const isSample = liveOptions.length === 0
  const options = useMemo(
    () => (isSample ? selectableDevices(sampleProjects()) : liveOptions),
    [isSample, liveOptions],
  )
  const [deviceId, setDeviceId] = useState('')
  const [actorId, setActorId] = useState('')

  const selected = options.find((option) => option.device.deviceId === deviceId) ?? options[0]
  const actors = selected.device.actors.filter((actor) => actor.data.length > 0)
  const actor = actors.find((item) => item.actorId === actorId) ?? actors[0]
  const stats = readingStats(actor.data)
  const Trend = stats ? trend[stats.trend].icon : ArrowRight

  return (
    <section id="demonstracao" className="demo-section lp-container" aria-labelledby="demo-title">
      <header>
        <h2 id="demo-title">DEMONSTRAÇÃO</h2>
        <p>
          Esse é um preview dos dados já tratados e como são apresentados no{' '}
          <strong>Dashboard</strong>.
        </p>
      </header>
      <div className="demo-panel" aria-busy={isLoading}>
        <div className="demo-toolbar">
          <label>
            Dispositivo público
            <select
              value={selected.device.deviceId}
              onChange={(event) => {
                setDeviceId(event.target.value)
                setActorId('')
              }}
              disabled={isSample}
            >
              {options.map(({ project, device }) => (
                <option key={device.deviceId} value={device.deviceId}>
                  {project.projectName} · {device.deviceName}
                </option>
              ))}
            </select>
          </label>
          <span className={`demo-source${isSample ? ' is-sample' : ''}`} role="status">
            {isLoading
              ? 'Carregando dados públicos…'
              : isSample
                ? error
                  ? 'API indisponível · dados de exemplo'
                  : 'Dados de exemplo · nenhum projeto público com leituras ainda'
                : 'Dados reais da API UAI.py'}
          </span>
        </div>

        <div className="demo-top">
          <article className="demo-project">
            <div className="demo-project-head">
              <span className="demo-icon">
                <Folder size={18} aria-hidden="true" />
              </span>
              <h3>{selected.project.projectName}</h3>
            </div>
            <dl className="demo-project-meta">
              <div>
                <dt>DISPOSITIVO</dt>
                <dd>
                  <Cpu size={14} aria-hidden="true" />
                  {selected.device.deviceName}
                </dd>
              </div>
              <div>
                <dt>TIPO</dt>
                <dd>
                  <Tag size={14} aria-hidden="true" />
                  {deviceTypeLabel[selected.device.deviceType]}
                </dd>
              </div>
              <div>
                <dt>STATUS</dt>
                <dd>
                  <Radio size={14} aria-hidden="true" />
                  {statusLabel[selected.device.status]}
                </dd>
              </div>
            </dl>
          </article>

          {stats && (
            <article className="demo-metric">
              <div className="demo-metric-head">
                <span className="demo-icon">
                  <Cpu size={18} aria-hidden="true" />
                </span>
                <h3>{actor.actorName}</h3>
                <span className="demo-metric-more" aria-hidden="true">
                  . . .
                </span>
              </div>
              <div className="demo-metric-body">
                <p className="demo-metric-value">
                  <strong>{formatNumber(stats.last)}</strong>
                  <span>{actor.unitOfMeasurement}</span>
                </p>
                <p className="demo-metric-foot">
                  <span className={`demo-pill trend-${stats.trend}`}>
                    <Trend size={14} aria-hidden="true" />
                    {trend[stats.trend].label}
                  </span>
                  <span>Atualizado {formatRelative(stats.updatedAt)}</span>
                </p>
              </div>
            </article>
          )}
        </div>

        <ReadingsChart actor={actor} />

        <div className="demo-sensors">
          {actors.map((item) => (
            <SensorRow
              key={item.actorId}
              actor={item}
              selected={item.actorId === actor.actorId}
              onSelect={() => setActorId(item.actorId)}
            />
          ))}
        </div>
      </div>
    </section>
  )
}

function ReadingsChart({ actor }: { actor: PublicActor }) {
  const values = actor.data.map((reading) => reading.value)
  const ticks = niceTicks(Math.min(...values), Math.max(...values))
  const domain: [number, number] = [ticks[0], ticks[ticks.length - 1]]
  const points = chartPoints(actor.data, PLOT_WIDTH, PLOT_HEIGHT, domain)
  const line = points.map((point) => `${point.x},${point.y}`).join(' ')
  const area = `0,${PLOT_HEIGHT} ${line} ${PLOT_WIDTH},${PLOT_HEIGHT}`
  const step = Math.max(1, Math.ceil(points.length / 10))
  const labels = points.filter((_, index) => index % step === 0)
  return (
    <figure
      className="demo-chart"
      aria-label={`Gráfico de ${actor.actorName} com as últimas ${points.length} leituras`}
    >
      <div className="demo-chart-body">
        <ol className="demo-chart-grid" aria-hidden="true">
          {[...ticks].reverse().map((tick) => (
            <li key={tick}>
              <span>{withUnit(tick, actor.unitOfMeasurement)}</span>
            </li>
          ))}
        </ol>
        <svg
          className="demo-chart-plot"
          viewBox={`0 0 ${PLOT_WIDTH} ${PLOT_HEIGHT}`}
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <polygon points={area} className="demo-chart-area" />
          <polyline points={line} className="demo-chart-line" vectorEffect="non-scaling-stroke" />
        </svg>
      </div>
      <figcaption className="demo-chart-x">
        {labels.map((point) => (
          <span key={point.reading.id}>{formatTime(point.reading.timestamp)}</span>
        ))}
      </figcaption>
    </figure>
  )
}

function SensorRow({
  actor,
  selected,
  onSelect,
}: {
  actor: PublicActor
  selected: boolean
  onSelect: () => void
}) {
  const stats = readingStats(actor.data)
  if (!stats) return null
  const unit = actor.unitOfMeasurement
  return (
    <button
      type="button"
      className={`demo-sensor${selected ? ' is-selected' : ''}`}
      aria-pressed={selected}
      onClick={onSelect}
    >
      <span className="demo-sensor-name">
        <span className="demo-icon is-small">
          <Inbox size={18} aria-hidden="true" />
        </span>
        <span>
          <strong>{actor.actorName}</strong>
          <small>
            Sensor #{actor.actorName.toLowerCase().replace(/\s+/g, '-')} · {unit}
          </small>
        </span>
      </span>
      <span className="demo-sensor-values">
        <strong>{withUnit(stats.last, unit)}</strong>
        <span className="demo-sensor-stats">
          <span>
            <small>MÍN</small>
            {withUnit(stats.min, unit)}
          </span>
          <span>
            <small>MÉDIA</small>
            {withUnit(stats.avg, unit)}
          </span>
          <span>
            <small>MAX</small>
            {withUnit(stats.max, unit)}
          </span>
        </span>
      </span>
      <span className={`demo-pill has-dot trend-${stats.trend}`}>{trend[stats.trend].label}</span>
    </button>
  )
}
