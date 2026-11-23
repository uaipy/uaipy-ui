import { useCallback, useMemo, useState } from 'react'
import * as echarts from 'echarts/core'
import { BarChart, LineChart } from 'echarts/charts'
import {
  AriaComponent,
  DataZoomComponent,
  GridComponent,
  LegendComponent,
  MarkLineComponent,
  TooltipComponent,
} from 'echarts/components'
import { SVGRenderer } from 'echarts/renderers'
import type { EChartsOption } from 'echarts'

import {
  bucketReadings,
  bucketSizeFor,
  formatValue,
  sortReadings,
  type SensorSeries,
} from '../../lib/readings'

echarts.use([
  BarChart,
  LineChart,
  AriaComponent,
  DataZoomComponent,
  GridComponent,
  LegendComponent,
  MarkLineComponent,
  TooltipComponent,
  SVGRenderer,
])

export type ChartVariant = 'line' | 'bar'

const palette = ['#4887f6', '#59c3cf', '#e2635e', '#f5a623', '#0c9d61', '#9b6bff']
const fontFamily = "'Inter Variable', Inter, sans-serif"
/** Acima disso o gráfico ganha zoom (roda do mouse/arrastar) e barra de navegação. */
const ZOOM_THRESHOLD = 40

const tooltipDate = new Intl.DateTimeFormat('pt-BR', {
  day: '2-digit',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
})

const escapeHtml = (text: string) => text.replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`)

function withAlpha(hex: string, alpha: number) {
  const value = Number.parseInt(hex.slice(1), 16)
  return `rgba(${(value >> 16) & 255}, ${(value >> 8) & 255}, ${value & 255}, ${alpha})`
}

interface UnitGroup {
  unit: string
  items: { series: SensorSeries; color: string; name: string }[]
}

/** Agrupa os sensores por unidade: um gráfico por unidade, cada um com seu eixo. */
function groupByUnit(series: SensorSeries[], showDeviceName: boolean): UnitGroup[] {
  const groups = new Map<string, UnitGroup>()
  series.forEach((item, index) => {
    const unit = item.actor.unit_of_measurement
    const group = groups.get(unit) ?? { unit, items: [] }
    group.items.push({
      series: item,
      color: palette[index % palette.length],
      name: showDeviceName ? `${item.actor.name} · ${item.device.name}` : item.actor.name,
    })
    groups.set(unit, group)
  })
  return Array.from(groups.values())
}

interface TooltipItem {
  marker: string
  seriesIndex: number
  value: [number | string, number]
}

function buildOption(group: UnitGroup, variant: ChartVariant): EChartsOption {
  const { unit, items } = group
  const times = items.flatMap(({ series }) =>
    series.readings.map((reading) => Date.parse(reading.timestamp)),
  )
  const spanMs = times.length ? Math.max(...times) - Math.min(...times) : 0
  const bucketMs = bucketSizeFor(spanMs)
  const timeLabel = spanMs <= 48 * 3_600_000 ? '{HH}:{mm}' : '{dd}/{MM}'
  const pointCount = Math.max(...items.map(({ series }) => series.readings.length))
  const zoom = variant === 'line' && pointCount > ZOOM_THRESHOLD
  const legend = items.length > 1

  return {
    animation: false,
    aria: { enabled: true },
    textStyle: { fontFamily },
    grid: {
      top: legend ? 40 : 16,
      right: 20,
      bottom: zoom ? 52 : 28,
      left: 12,
      containLabel: true,
    },
    legend: legend
      ? {
          type: 'scroll',
          top: 4,
          left: 12,
          right: 12,
          icon: 'roundRect',
          itemWidth: 10,
          itemHeight: 10,
          itemGap: 16,
          textStyle: { color: '#4b4b4b', fontSize: 12, fontFamily },
        }
      : undefined,
    tooltip: {
      trigger: 'axis',
      confine: true,
      axisPointer:
        variant === 'bar' ? { type: 'shadow' } : { type: 'line', lineStyle: { color: '#bdddff' } },
      backgroundColor: '#fff',
      borderColor: '#eee',
      padding: [10, 12],
      textStyle: { color: '#1f1f1f', fontSize: 12, fontFamily },
      extraCssText: 'box-shadow: 0 4px 10px rgb(0 0 0 / 8%); border-radius: 8px;',
      formatter: (params) => {
        const list = (Array.isArray(params) ? params : [params]) as unknown as TooltipItem[]
        if (!list.length) return ''
        const header =
          variant === 'bar'
            ? `Média de ${tooltipDate.format(new Date(list[0].value[0]))}`
            : tooltipDate.format(new Date(list[0].value[0]))
        const rows = list
          .map(
            (entry) =>
              `<div style="display:flex;align-items:center;gap:12px;justify-content:space-between"><span>${entry.marker}${escapeHtml(items[entry.seriesIndex].name)}</span><strong>${escapeHtml(formatValue(entry.value[1], unit))}</strong></div>`,
          )
          .join('')
        return `<div style="margin-bottom:6px;color:#8e8e8e">${header}</div>${rows}`
      },
    },
    dataZoom: zoom
      ? [
          { type: 'inside', throttle: 50 },
          {
            type: 'slider',
            height: 18,
            bottom: 8,
            borderColor: '#eee',
            fillerColor: 'rgba(72, 135, 246, 0.12)',
            handleStyle: { color: '#fff', borderColor: '#4887f6' },
            moveHandleSize: 0,
            textStyle: { color: '#8e8e8e', fontSize: 10 },
            labelFormatter: (value: number) => tooltipDate.format(new Date(value)),
          },
        ]
      : undefined,
    xAxis: {
      type: 'time',
      axisTick: { show: false },
      axisLine: { lineStyle: { color: '#e1e1e1' } },
      axisLabel: { color: '#868c92', fontSize: 12, hideOverlap: true, formatter: timeLabel },
      splitLine: { show: false },
    },
    yAxis: {
      type: 'value',
      scale: variant === 'line',
      splitNumber: 4,
      axisLabel: {
        color: '#8e8e8e',
        fontSize: 12,
        formatter: (value: number) => formatValue(value, unit),
      },
      splitLine: { lineStyle: { color: '#f0f0f0', type: 'dashed' } },
    },
    series: items.map(({ series, color, name }) => {
      const alert = series.actor.alert
      const thresholds = [
        alert?.min_value !== undefined ? { yAxis: alert.min_value, name: 'mín' } : null,
        alert?.max_value !== undefined ? { yAxis: alert.max_value, name: 'máx' } : null,
      ].filter((line): line is { yAxis: number; name: string } => line !== null)
      // Faixa de alerta configurada no sensor, só quando há um sensor no gráfico (evita poluir).
      const markLine =
        thresholds.length && items.length === 1
          ? {
              silent: true,
              symbol: 'none',
              lineStyle: { color: '#ec2d30', type: 'dashed' as const, width: 1 },
              label: {
                position: 'insideEndTop' as const,
                color: '#ec2d30',
                fontSize: 11,
                formatter: (param: { name?: string; value?: unknown }) =>
                  `Alerta ${param.name} ${formatValue(Number(param.value), unit)}`,
              },
              data: thresholds,
            }
          : undefined

      if (variant === 'bar') {
        return {
          name,
          type: 'bar' as const,
          color,
          barMaxWidth: 22,
          barGap: '15%',
          itemStyle: { borderRadius: [4, 4, 0, 0] },
          emphasis: { focus: 'series' as const },
          data: bucketReadings(series.readings, bucketMs).map((bucket) => [
            bucket.start + bucketMs / 2,
            bucket.value,
          ]),
          markLine,
        }
      }
      return {
        name,
        type: 'line' as const,
        color,
        smooth: 0.25,
        sampling: 'lttb' as const,
        showSymbol: series.readings.length < 3,
        symbol: 'circle',
        symbolSize: 7,
        lineStyle: { width: 2.5 },
        emphasis: { focus: 'series' as const, lineStyle: { width: 3 } },
        areaStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: withAlpha(color, items.length > 1 ? 0.14 : 0.28) },
            { offset: 1, color: withAlpha(color, 0) },
          ]),
        },
        data: sortReadings(series.readings).map((reading) => [reading.timestamp, reading.value]),
        markLine,
      }
    }),
  }
}

function UnitChart({
  group,
  variant,
  height,
  label,
}: {
  group: UnitGroup
  variant: ChartVariant
  height: number
  label: string
}) {
  const option = useMemo(() => buildOption(group, variant), [group, variant])
  // Callback ref com cleanup (React 19): recria o gráfico quando dados ou tipo mudam.
  const attachChart = useCallback(
    (element: HTMLDivElement | null) => {
      if (!element) return
      const chart = echarts.init(element, undefined, { renderer: 'svg' })
      chart.setOption(option)
      const observer = new ResizeObserver(() => chart.resize())
      observer.observe(element)
      return () => {
        observer.disconnect()
        chart.dispose()
      }
    },
    [option],
  )
  return (
    <div
      className="series-chart-canvas"
      style={{ height }}
      ref={attachChart}
      role="img"
      aria-label={label}
    />
  )
}

interface SeriesChartProps {
  series: SensorSeries[]
  className: string
  label: string
  variant?: ChartVariant
  /** Altura fixa do gráfico (não cresce com o número de sensores). */
  height?: number
}

/** Rótulo da aba: nome do sensor, ou quantos sensores compartilham a unidade. */
function tabLabel(group: UnitGroup) {
  const names = group.items.map((item) => item.series.actor.name)
  return names.length <= 2 ? names.join(' e ') : `${names.length} sensores`
}

export function SeriesChart({
  series,
  className,
  label,
  variant = 'line',
  height = 320,
}: SeriesChartProps) {
  const groups = useMemo(() => {
    const showDeviceName = new Set(series.map((item) => item.device.id)).size > 1
    return groupByUnit(series, showDeviceName)
  }, [series])
  const [activeUnit, setActiveUnit] = useState('')
  // Uma unidade por vez em altura fixa; se a aba escolhida sumir, volta para a primeira.
  const active = groups.find((group) => group.unit === activeUnit) ?? groups[0]
  if (!active) return null

  return (
    <div className={`series-chart ${className}`} role="group" aria-label={label}>
      {groups.length > 1 && (
        <div className="series-chart-tabs" role="tablist" aria-label="Unidade de medida">
          {groups.map((group) => (
            <button
              key={group.unit}
              type="button"
              role="tab"
              aria-selected={group === active}
              onClick={() => setActiveUnit(group.unit)}
            >
              {tabLabel(group)}
              <span>{group.unit}</span>
            </button>
          ))}
        </div>
      )}
      <UnitChart
        key={active.unit}
        group={active}
        variant={variant}
        height={height}
        label={`${label} — ${active.items.map((item) => item.name).join(', ')} (${active.unit})`}
      />
    </div>
  )
}
