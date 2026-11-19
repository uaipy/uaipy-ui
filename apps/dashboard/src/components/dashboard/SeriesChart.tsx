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

const palette = ['#4bc5d8', '#fa6b69', '#5498ff', '#f5a623', '#0c9d61', '#9b6bff']

/** Uma série por sensor no eixo de tempo; um eixo Y por unidade de medida. */
function buildOption(series: SensorSeries[], showDeviceName: boolean): EChartsOption {
  const units = Array.from(new Set(series.map((item) => item.actor.unit_of_measurement)))
  return {
    animation: false,
    aria: { enabled: true, decal: { show: true } },
    color: palette,
    grid: { top: 24, right: units.length > 1 ? 56 : 24, bottom: 66, left: 48 },
    legend: {
      type: 'scroll',
      bottom: 0,
      icon: 'roundRect',
      itemWidth: 8,
      itemHeight: 8,
      textStyle: { color: '#4b4b4b', fontSize: 11 },
    },
    tooltip: { trigger: 'axis' },
    xAxis: {
      type: 'time',
      axisTick: { show: false },
      axisLine: { lineStyle: { color: '#e4e4e4' } },
      axisLabel: { color: '#8e8e8e', fontSize: 10, hideOverlap: true },
    },
    yAxis: units.map((unit, index) => ({
      type: 'value',
      name: unit,
      scale: true,
      position: index % 2 === 0 ? 'left' : 'right',
      offset: Math.floor(index / 2) * 48,
      nameTextStyle: { color: '#8e8e8e' },
      axisLabel: { color: '#8e8e8e', fontSize: 10 },
      splitLine: { show: index === 0, lineStyle: { color: '#eeeeee' } },
    })),
    series: series.map((item) => ({
      name: showDeviceName
        ? `${item.actor.name} (${item.actor.unit_of_measurement}) · ${item.device.name}`
        : `${item.actor.name} (${item.actor.unit_of_measurement})`,
      type: 'line',
      yAxisIndex: units.indexOf(item.actor.unit_of_measurement),
      data: sortReadings(item.readings).map((reading) => [reading.timestamp, reading.value]),
      smooth: true,
      showSymbol: item.readings.length < 3,
      lineStyle: { width: 2 },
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
