import { useCallback, useMemo } from 'react'
import * as echarts from 'echarts/core'
import { LineChart } from 'echarts/charts'
import { AriaComponent, GridComponent, LegendComponent, TooltipComponent } from 'echarts/components'
import { SVGRenderer } from 'echarts/renderers'
import type { EChartsOption } from 'echarts'

import { sortReadings, type SensorSeries } from '../../lib/readings'

echarts.use([
  LineChart,
  AriaComponent,
  GridComponent,
  LegendComponent,
  TooltipComponent,
  SVGRenderer,
])

const palette = ['#59c3cf', '#e2635e', '#4887f6', '#f5a623', '#0c9d61', '#9b6bff']
const fontFamily = "'Inter Variable', Inter, sans-serif"

/** Uma série por sensor no eixo de tempo; um eixo Y por unidade de medida. */
function buildOption(series: SensorSeries[], showDeviceName: boolean): EChartsOption {
  const units = Array.from(new Set(series.map((item) => item.actor.unit_of_measurement)))
  const times = series.flatMap((item) =>
    item.readings.map((reading) => Date.parse(reading.timestamp)),
  )
  const spanHours = times.length ? (Math.max(...times) - Math.min(...times)) / 3_600_000 : 0
  // Até 2 dias: "HH:mm"; acima: "dd/MM" (evita o rótulo solto do dia na virada).
  const timeLabel = spanHours <= 48 ? '{HH}:{mm}' : '{dd}/{MM}'
  return {
    animation: false,
    aria: { enabled: true, decal: { show: true } },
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
    tooltip: { trigger: 'axis' },
    xAxis: {
      type: 'time',
      axisTick: { show: false },
      axisLine: { lineStyle: { color: '#e4e4e4' } },
      axisLabel: { color: '#868c92', fontSize: 12, hideOverlap: true, formatter: timeLabel },
    },
    yAxis: units.map((unit, index) => ({
      type: 'value',
      name: unit,
      scale: true,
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
    series: series.map((item, index) => ({
      name: showDeviceName
        ? `${item.actor.name} (${item.actor.unit_of_measurement}) · ${item.device.name}`
        : `${item.actor.name} (${item.actor.unit_of_measurement})`,
      type: 'line',
      yAxisIndex: units.indexOf(item.actor.unit_of_measurement),
      data: sortReadings(item.readings).map((reading) => [reading.timestamp, reading.value]),
      smooth: true,
      showSymbol: item.readings.length < 3,
      lineStyle: { width: 2 },
      areaStyle: index === 0 ? { opacity: 0.22 } : undefined,
    })),
  }
}

interface SeriesChartProps {
  series: SensorSeries[]
  className: string
  label: string
}

export function SeriesChart({ series, className, label }: SeriesChartProps) {
  const option = useMemo(() => {
    const showDeviceName = new Set(series.map((item) => item.device.id)).size > 1
    return buildOption(series, showDeviceName)
  }, [series])

  // Callback ref com cleanup (React 19): recria o gráfico quando as séries mudam.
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
