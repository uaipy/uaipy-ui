import { useCallback } from 'react'
import * as echarts from 'echarts/core'
import { LineChart } from 'echarts/charts'
import { AriaComponent, GridComponent, LegendComponent, TooltipComponent } from 'echarts/components'
import { SVGRenderer } from 'echarts/renderers'
import type { EChartsOption } from 'echarts'

echarts.use([
  LineChart,
  AriaComponent,
  GridComponent,
  LegendComponent,
  TooltipComponent,
  SVGRenderer,
])

const times = [
  '03:00',
  '03:30',
  '04:00',
  '04:30',
  '05:00',
  '05:30',
  '06:00',
  '06:30',
  '07:00',
  '07:30',
]

// Placeholder readings reproduce the Figma preview until the dashboard API supplies series data.
const option: EChartsOption = {
  animation: false,
  aria: { enabled: true, decal: { show: true } },
  color: ['#4bc5d8', '#fa6b69', '#5498ff'],
  grid: { top: 14, right: 44, bottom: 66, left: 38, containLabel: false },
  legend: {
    type: 'scroll',
    bottom: 0,
    icon: 'roundRect',
    itemWidth: 8,
    itemHeight: 8,
    textStyle: { color: '#4b4b4b', fontSize: 11 },
    selectedMode: true,
  },
  tooltip: { trigger: 'axis' },
  xAxis: {
    type: 'category',
    data: times,
    boundaryGap: false,
    axisTick: { show: false },
    axisLine: { lineStyle: { color: '#e4e4e4' } },
    axisLabel: { color: '#8e8e8e', fontSize: 10 },
  },
  yAxis: [
    {
      type: 'value',
      name: '°C',
      min: 0,
      max: 40,
      interval: 10,
      nameTextStyle: { color: '#8e8e8e' },
      axisLabel: { color: '#8e8e8e', fontSize: 10 },
      splitLine: { lineStyle: { color: '#eeeeee' } },
    },
    {
      type: 'value',
      name: '%',
      min: 0,
      max: 100,
      interval: 25,
      nameTextStyle: { color: '#8e8e8e' },
      axisLabel: { formatter: '{value}%', color: '#8e8e8e', fontSize: 10 },
      splitLine: { show: false },
    },
  ],
  series: [
    {
      name: 'Temperatura (°C)',
      type: 'line',
      data: [22, 23, 26, 27, 25, 29, 31, 30, 32, 33],
      smooth: true,
      symbol: 'none',
      lineStyle: { width: 2 },
    },
    {
      name: 'Umidade do ar (%)',
      type: 'line',
      yAxisIndex: 1,
      data: [57, 55, 51, 54, 49, 47, 44, 46, 43, 40],
      smooth: true,
      symbol: 'none',
      lineStyle: { width: 2 },
    },
    {
      name: 'Umidade do solo (%)',
      type: 'line',
      yAxisIndex: 1,
      data: [34, 35, 34, 37, 36, 38, 39, 38, 40, 41],
      smooth: true,
      symbol: 'none',
      lineStyle: { width: 2 },
    },
  ],
}

export function ReadingsChart({ projectName }: { projectName: string }) {
  const attachChart = useCallback((element: HTMLDivElement | null) => {
    if (!element) return
    const chart = echarts.init(element, undefined, { renderer: 'svg' })
    chart.setOption(option)
    const observer = new ResizeObserver(() => chart.resize())
    observer.observe(element)
    return () => {
      observer.disconnect()
      chart.dispose()
    }
  }, [])

  return (
    <div
      className="home-chart"
      ref={attachChart}
      role="img"
      aria-label={`Gráfico ilustrativo de leituras recentes de ${projectName}`}
    />
  )
}
