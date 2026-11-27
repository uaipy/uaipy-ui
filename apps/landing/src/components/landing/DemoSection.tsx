import { lazy, Suspense, useMemo, useState, type CSSProperties } from 'react'
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  ChartColumn,
  ChartLine,
  Cpu,
  Folder,
  Inbox,
  Radio,
  Tag,
} from 'lucide-react'
import type { PublicActor } from '../../entities/public-data'
import { usePublicData } from '../../hooks/use-public-data'
import {
  formatNumber,
  formatRelative,
  readingStats,
  sampleProjects,
  selectableDevices,
  withUnit,
} from '../../lib/readings'
import type { DemoChartVariant, DemoSeries } from './DemoChart'

const DemoChart = lazy(() =>
  import('./DemoChart').then((module) => ({ default: module.DemoChart })),
)

/** Cor fixa por posição do sensor no dispositivo (a mesma no gráfico e na lista). */
const palette = ['#4887f6', '#59c3cf', '#e2635e', '#f5a623', '#0c9d61', '#9b6bff']

const deviceTypeLabel = { sensor: 'Sensor', actuator: 'Atuador', gateway: 'Gateway' } as const
const statusLabel = { online: 'Online', offline: 'Sem conexão', error: 'Com erro' } as const
const trend = {
  up: { label: 'Aumento', icon: ArrowUp },
  down: { label: 'Queda', icon: ArrowDown },
  stable: { label: 'Estável', icon: ArrowRight },
} as const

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
  const [variant, setVariant] = useState<DemoChartVariant>('line')

  const selected = options.find((option) => option.device.deviceId === deviceId) ?? options[0]
  const actors = selected.device.actors.filter((actor) => actor.data.length > 0)
  const actor = actors.find((item) => item.actorId === actorId) ?? actors[0]
  // Sensores agrupados por unidade: o gráfico mostra uma unidade por vez (altura fixa).
  const groups = new Map<string, DemoSeries[]>()
  actors.forEach((item, index) => {
    const list = groups.get(item.unitOfMeasurement) ?? []
    list.push({ actor: item, color: palette[index % palette.length] })
    groups.set(item.unitOfMeasurement, list)
  })
  const unit = actor.unitOfMeasurement
  const unitSeries = groups.get(unit) ?? []
  const colorOf = (id: string) =>
    palette[
      Math.max(
        0,
        actors.findIndex((item) => item.actorId === id),
      ) % palette.length
    ]
  const stats = readingStats(actor.data)
  const Trend = stats ? trend[stats.trend].icon : ArrowRight

  return (
    <section
      id="demonstracao"
      className="demo-section lp-container"
      aria-labelledby="demo-title"
      data-section="demonstracao"
    >
      <header>
        <h2 id="demo-title" className="section-title">
          Demonstração
        </h2>
        <p>
          Veja como as leituras dos sensores chegam ao <strong>dashboard</strong> da UAI.py: já
          tratadas, com histórico recente e resumo de mínima, média e máxima.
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

        <figure className="demo-chart">
          <figcaption className="demo-chart-head">
            <span>
              {unitSeries.length > 1 ? `${unitSeries.length} sensores em ${unit}` : actor.actorName}{' '}
              · últimas {actor.data.length} leituras
            </span>
            <span className="chart-variant-toggle" role="group" aria-label="Tipo de gráfico">
              <button
                type="button"
                aria-pressed={variant === 'line'}
                onClick={() => setVariant('line')}
              >
                <ChartLine aria-hidden="true" size={16} />
                Linha
              </button>
              <button
                type="button"
                aria-pressed={variant === 'bar'}
                onClick={() => setVariant('bar')}
              >
                <ChartColumn aria-hidden="true" size={16} />
                Barras
              </button>
            </span>
          </figcaption>
          {groups.size > 1 && (
            <div className="demo-unit-tabs" role="tablist" aria-label="Unidade de medida">
              {Array.from(groups.entries()).map(([groupUnit, list]) => (
                <button
                  key={groupUnit}
                  type="button"
                  role="tab"
                  aria-selected={groupUnit === unit}
                  onClick={() => setActorId(list[0].actor.actorId)}
                >
                  {list.length <= 2
                    ? list.map((item) => item.actor.actorName).join(' e ')
                    : `${list.length} sensores`}
                  <span>{groupUnit}</span>
                </button>
              ))}
            </div>
          )}
          <Suspense fallback={<div className="demo-chart-canvas" role="status" />}>
            <DemoChart
              series={unitSeries}
              unit={unit}
              variant={variant}
              highlightId={actor.actorId}
            />
          </Suspense>
        </figure>

        <div className="demo-sensors" aria-label={`${actors.length} sensores do dispositivo`}>
          {actors.map((item) => (
            <SensorRow
              key={item.actorId}
              actor={item}
              color={colorOf(item.actorId)}
              selected={item.actorId === actor.actorId}
              onSelect={() => setActorId(item.actorId)}
            />
          ))}
        </div>
      </div>
    </section>
  )
}

function SensorRow({
  actor,
  color,
  selected,
  onSelect,
}: {
  actor: PublicActor
  color: string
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
      style={{ '--sensor-color': color } as CSSProperties}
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
