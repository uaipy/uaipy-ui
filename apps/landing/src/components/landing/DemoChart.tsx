import { useCallback, useMemo } from 'react'
import * as echarts from 'echarts/core'
import { BarChart, LineChart } from 'echarts/charts'
import { AriaComponent, GridComponent, LegendComponent, TooltipComponent } from 'echarts/components'
import { SVGRenderer } from 'echarts/renderers'
import type { EChartsOption } from 'echarts'

import type { PublicActor } from '../../entities/public-data'
import { niceTicks, sortReadings, withUnit } from '../../lib/readings'

echarts.use([
  BarChart,
  LineChart,
  AriaComponent,
  GridComponent,
  LegendComponent,
  TooltipComponent,
  SVGRenderer,
])

export type DemoChartVariant = 'line' | 'bar'

const fontFamily = "'Inter Variable', Inter, sans-serif"
const tooltipDate = new Intl.DateTimeFormat('pt-BR', {
  day: '2-digit',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
})

const escapeHtml = (text: string) => text.replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`)

export interface DemoSeries {
  actor: PublicActor
  color: string
}

interface TooltipItem {
  marker: string
  seriesIndex: number
  value: [string, number]
}

function buildOption(
  series: DemoSeries[],
  unit: string,
  variant: DemoChartVariant,
  highlightId: string,
): EChartsOption {
  const values = series.flatMap(({ actor }) => actor.data.map((reading) => reading.value))
  // Barras partem de zero; a escala "redonda" é recalculada para esse intervalo.
  const min = Math.min(...values)
  const ticks = niceTicks(variant === 'bar' ? Math.min(0, min) : min, Math.max(...values))
  const lo = ticks[0]
  const hi = ticks[ticks.length - 1]
  const legend = series.length > 1

  return {
    animation: false,
    aria: { enabled: true },
    textStyle: { fontFamily },
    grid: { top: legend ? 40 : 16, right: 16, bottom: 32, left: 64 },
    legend: legend
      ? {
          type: 'scroll',
          top: 0,
          left: 64,
          right: 16,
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
      axisPointer: { type: variant === 'bar' ? 'shadow' : 'line' },
      backgroundColor: '#fff',
      borderColor: '#eee',
      padding: [10, 12],
      textStyle: { color: '#1f1f1f', fontSize: 12, fontFamily },
      extraCssText: 'box-shadow: 0 4px 10px rgb(0 0 0 / 8%); border-radius: 8px;',
      formatter: (params) => {
        const list = (Array.isArray(params) ? params : [params]) as unknown as TooltipItem[]
        if (!list.length) return ''
        const rows = list
          .map(
            (item) =>
              `<div style="display:flex;align-items:center;gap:12px;justify-content:space-between"><span>${item.marker}${escapeHtml(series[item.seriesIndex].actor.actorName)}</span><strong>${escapeHtml(withUnit(item.value[1], unit))}</strong></div>`,
          )
          .join('')
        return `<div style="margin-bottom:6px;color:#8e8e8e">${tooltipDate.format(new Date(list[0].value[0]))}</div>${rows}`
      },
    },
    xAxis: {
      type: 'time',
      axisTick: { show: true, lineStyle: { color: '#d2d7d9' } },
      axisLine: { lineStyle: { color: '#d2d7d9' } },
      axisLabel: { color: '#868c92', fontSize: 12, hideOverlap: true, formatter: '{HH}:{mm}' },
    },
    yAxis: {
      type: 'value',
      min: lo,
      max: hi,
      interval: (hi - lo) / Math.max(1, ticks.length - 1),
      axisLabel: {
        color: '#8e8e8e',
        fontSize: 12,
        formatter: (value: number) => withUnit(value, unit),
      },
      splitLine: { lineStyle: { color: '#eeeeee', type: 'dashed' } },
    },
    series: series.map(({ actor, color }) => {
      const highlighted = actor.actorId === highlightId
      const data = sortReadings(actor.data).map((reading) => [reading.timestamp, reading.value])
      return variant === 'bar'
        ? {
            type: 'bar' as const,
            name: actor.actorName,
            color,
            data,
            barMaxWidth: 18,
            barGap: '15%',
            itemStyle: { borderRadius: [3, 3, 0, 0], opacity: highlighted || !legend ? 1 : 0.55 },
          }
        : {
            type: 'line' as const,
            name: actor.actorName,
            color,
            data,
            z: highlighted ? 3 : 2,
            showSymbol: false,
            symbolSize: 7,
            lineStyle: { width: highlighted ? 3 : 2, opacity: highlighted || !legend ? 1 : 0.6 },
            // Só o sensor selecionado ganha área, para não poluir com vários sensores.
            areaStyle: highlighted ? { color: color + '33' } : undefined,
          }
    }),
  }
}

interface DemoChartProps {
  series: DemoSeries[]
  unit: string
  variant: DemoChartVariant
  highlightId: string
}

export function DemoChart({ series, unit, variant, highlightId }: DemoChartProps) {
  const option = useMemo(
    () => buildOption(series, unit, variant, highlightId),
    [series, unit, variant, highlightId],
  )
  // Callback ref com cleanup (React 19): recria o gráfico quando dados, tipo ou destaque mudam.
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
      className="demo-chart-canvas"
      ref={attachChart}
      role="img"
      aria-label={`Gráfico de ${series.map((item) => item.actor.actorName).join(', ')} (${unit})`}
    />
  )
}
