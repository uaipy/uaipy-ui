import { useCallback, useMemo } from 'react'
import * as echarts from 'echarts/core'
import { BarChart, LineChart } from 'echarts/charts'
import { AriaComponent, GridComponent, LegendComponent, TooltipComponent } from 'echarts/components'
import { SVGRenderer } from 'echarts/renderers'
import type { EChartsOption } from 'echarts'

import { formatValue, sortReadings, type SensorSeries } from '../../lib/readings'

echarts.use([
  BarChart,
  LineChart,
  AriaComponent,
  GridComponent,
  LegendComponent,
  TooltipComponent,
  SVGRenderer,
])

export type ChartVariant = 'line' | 'bar'

const palette = ['#59c3cf', '#e2635e', '#4887f6', '#f5a623', '#0c9d61', '#9b6bff']
const fontFamily = "'Inter Variable', Inter, sans-serif"
const tooltipDate = new Intl.DateTimeFormat('pt-BR', {
  day: '2-digit',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
})

const escapeHtml = (text: string) => text.replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`)

interface TooltipItem {
  marker: string
  seriesIndex: number
  value: [string, number]
}

/** Uma série por sensor no eixo de tempo; um eixo Y por unidade de medida. */
function buildOption(
  series: SensorSeries[],
  variant: ChartVariant,
  showDeviceName: boolean,
): EChartsOption {
  const units = Array.from(new Set(series.map((item) => item.actor.unit_of_measurement)))
  const times = series.flatMap((item) =>
    item.readings.map((reading) => Date.parse(reading.timestamp)),
  )
  const spanHours = times.length ? (Math.max(...times) - Math.min(...times)) / 3_600_000 : 0
  // Até 2 dias: "HH:mm"; acima: "dd/MM" (evita o rótulo solto do dia na virada).
  const timeLabel = spanHours <= 48 ? '{HH}:{mm}' : '{dd}/{MM}'
  const names = series.map((item) =>
    showDeviceName
      ? `${item.actor.name} (${item.actor.unit_of_measurement}) · ${item.device.name}`
      : `${item.actor.name} (${item.actor.unit_of_measurement})`,
  )

  return {
    animation: false,
    aria: { enabled: true },
    color: palette,
    textStyle: { fontFamily },
    grid: { top: 28, right: units.length > 1 ? 56 : 24, bottom: 56, left: 48 },
    legend: {
      type: 'scroll',
      bottom: 0,
      left: 40,
      icon: 'rect',
      itemWidth: 7,
      itemHeight: 7,
      itemGap: 20,
      textStyle: { color: '#000', fontSize: 12, fontWeight: 300, fontFamily },
    },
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
        const items = (Array.isArray(params) ? params : [params]) as unknown as TooltipItem[]
        if (!items.length) return ''
        const header = tooltipDate.format(new Date(items[0].value[0]))
        const rows = items
          .map((item) => {
            const unit = series[item.seriesIndex].actor.unit_of_measurement
            return `<div style="display:flex;align-items:center;gap:8px;justify-content:space-between"><span>${item.marker}${escapeHtml(names[item.seriesIndex])}</span><strong>${escapeHtml(formatValue(item.value[1], unit))}</strong></div>`
          })
          .join('')
        return `<div style="margin-bottom:6px;color:#8e8e8e">${header}</div>${rows}`
      },
    },
    xAxis: {
      type: 'time',
      axisTick: { show: false },
      axisLine: { lineStyle: { color: '#e4e4e4' } },
      axisLabel: { color: '#868c92', fontSize: 12, hideOverlap: true, formatter: timeLabel },
    },
    yAxis: units.map((unit, index) => ({
      type: 'value',
      name: unit,
      scale: variant === 'line',
      position: index % 2 === 0 ? 'left' : 'right',
      offset: Math.floor(index / 2) * 48,
      nameTextStyle: { color: '#8e8e8e' },
      axisLabel: {
        color: '#8e8e8e',
        fontSize: 12,
        formatter: unit === '%' ? '{value}%' : '{value}',
      },
      splitLine: { show: index === 0, lineStyle: { color: '#eeeeee', type: 'dashed' } },
    })),
    series: series.map((item, index) => {
      const base = {
        name: names[index],
        yAxisIndex: units.indexOf(item.actor.unit_of_measurement),
        data: sortReadings(item.readings).map((reading) => [reading.timestamp, reading.value]),
        emphasis: { focus: 'series' as const },
      }
      return variant === 'bar'
        ? {
            ...base,
            type: 'bar' as const,
            barMaxWidth: 14,
            itemStyle: { borderRadius: [3, 3, 0, 0] },
          }
        : {
            ...base,
            type: 'line' as const,
            smooth: true,
            showSymbol: item.readings.length < 3,
            symbolSize: 6,
            lineStyle: { width: 2 },
            areaStyle: index === 0 ? { opacity: 0.22 } : undefined,
          }
    }),
  }
}

interface SeriesChartProps {
  series: SensorSeries[]
  className: string
  label: string
  variant?: ChartVariant
}

export function SeriesChart({ series, className, label, variant = 'line' }: SeriesChartProps) {
  const option = useMemo(() => {
    const showDeviceName = new Set(series.map((item) => item.device.id)).size > 1
    return buildOption(series, variant, showDeviceName)
  }, [series, variant])

  // Callback ref com cleanup (React 19): recria o gráfico quando séries ou tipo mudam.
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

  return <div className={className} ref={attachChart} role="img" aria-label={label} />
}
