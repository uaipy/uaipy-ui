import { useMemo, useState } from 'react'
import type { PublicActor } from '../../entities/public-data'
import { usePublicData } from '../../hooks/use-public-data'
import {
  chartPoints,
  formatNumber,
  formatRelative,
  formatTime,
  readingStats,
  sampleProjects,
  selectableDevices,
} from '../../lib/readings'

const CHART_WIDTH = 600
const CHART_HEIGHT = 210

const deviceTypeLabel = { sensor: 'Sensor', actuator: 'Atuador', gateway: 'Gateway' } as const
const statusLabel = { online: 'Online', offline: 'Sem conexão', error: 'Com erro' } as const
const trendLabel = { up: '↑ Aumento', down: '↓ Queda', stable: '→ Estável' } as const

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
                : '● Dados reais da API UAI.py'}
          </span>
        </div>
        <div className="project-card">
          <div className="project-heading">
            <span className="round-icon">⌁</span>
            <strong>{selected.project.projectName}</strong>
          </div>
          <div className="project-meta">
            <span>
              DISPOSITIVO<strong>⌖ {selected.device.deviceName}</strong>
            </span>
            <span>
              TIPO<strong>♙ {deviceTypeLabel[selected.device.deviceType]}</strong>
            </span>
            <span>
              STATUS<strong>◷ {statusLabel[selected.device.status]}</strong>
            </span>
          </div>
        </div>
        {stats && (
          <div className="temperature-card">
            <span>{actor.actorName}</span>
            <strong>
              {formatNumber(stats.last)}
              <small>{actor.unitOfMeasurement}</small>
            </strong>
            <em className={`trend-${stats.trend}`}>{trendLabel[stats.trend]}</em>
            <small>Atualizado {formatRelative(stats.updatedAt)}</small>
          </div>
        )}
        <ReadingsChart actor={actor} />
        {actors.map((item) => (
          <SensorRow
            key={item.actorId}
            actor={item}
            selected={item.actorId === actor.actorId}
            onSelect={() => setActorId(item.actorId)}
          />
        ))}
      </div>
    </section>
  )
}

function ReadingsChart({ actor }: { actor: PublicActor }) {
  const points = chartPoints(actor.data, CHART_WIDTH, CHART_HEIGHT)
  const line = points.map((point) => `${point.x},${point.y}`).join(' ')
  const area = `0,${CHART_HEIGHT} ${line} ${CHART_WIDTH},${CHART_HEIGHT}`
  const step = Math.max(1, Math.floor((points.length - 1) / 4))
  const labels = points.filter((_, index) => index % step === 0 || index === points.length - 1)
  return (
    <figure
      className="chart-card"
      aria-label={`Gráfico de ${actor.actorName} com as últimas ${points.length} leituras`}
    >
      <svg
        className="chart-svg"
        viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`}
        preserveAspectRatio="none"
        role="img"
        aria-hidden="true"
      >
        <polygon points={area} className="chart-area" />
        <polyline points={line} className="chart-stroke" vectorEffect="non-scaling-stroke" />
      </svg>
      <figcaption className="chart-labels">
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
      className={`sensor-row${selected ? ' is-selected' : ''}`}
      aria-pressed={selected}
      onClick={onSelect}
    >
      <span className="round-icon">⌁</span>
      <span>
        <strong>{actor.actorName}</strong>
        <small>
          Sensor #{actor.actorName.toLowerCase()} · {unit}
        </small>
      </span>
      <strong>
        {formatNumber(stats.last)}
        {unit}
      </strong>
      <span>
        <small>MÍN</small>
        {formatNumber(stats.min)} {unit}
      </span>
      <span>
        <small>MÉDIA</small>
        {formatNumber(stats.avg)} {unit}
      </span>
      <span>
        <small>MAX</small>
        {formatNumber(stats.max)} {unit}
      </span>
      <em className={`trend-${stats.trend}`}>{trendLabel[stats.trend]}</em>
    </button>
  )
}
