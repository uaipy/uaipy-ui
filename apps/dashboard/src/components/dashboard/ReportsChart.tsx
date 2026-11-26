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

const option: EChartsOption = {
  animation: false,
  aria: { enabled: true },
  color: ['#59c3cf', '#e2635e', '#4887f6'],
  grid: { top: 14, right: 24, bottom: 66, left: 42 },
  legend: {
    type: 'scroll',
    left: 43,
    width: 500,
    bottom: 0,
    orient: 'horizontal',
    itemGap: 24,
    icon: 'roundRect',
    itemWidth: 8,
    itemHeight: 8,
    textStyle: { color: '#4b4b4b', fontSize: 11 },
  },
  tooltip: { trigger: 'axis' },
  xAxis: {
    type: 'category',
    data: [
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
    ],
    boundaryGap: false,
    axisTick: { show: false },
    axisLabel: { color: '#8e8e8e', fontSize: 10 },
    axisLine: { lineStyle: { color: '#e1e1e1' } },
  },
  yAxis: {
    type: 'value',
    min: 0,
    max: 60,
    interval: 20,
    axisLabel: { formatter: '{value}%', color: '#8e8e8e', fontSize: 10 },
    splitLine: { lineStyle: { color: '#eeeeee', type: 'dashed' } },
  },
  series: [
    {
      name: 'Temperatura (°C)',
      type: 'line',
      data: [38, 39, 44, 34, 26, 38, 59, 52, 62, 57].map((value) => Math.min(value, 60)),
      smooth: false,
      symbol: 'none',
      lineStyle: { width: 1.5 },
      areaStyle: { opacity: 0.22 },
    },
    {
      name: 'Umidade do ar (%)',
      type: 'line',
      data: [27, 20, 32, 36, 31, 31, 39, 39, 49, 40],
      smooth: false,
      symbol: 'none',
      lineStyle: { width: 1.5 },
    },
    {
      name: 'Umidade do solo (%)',
      type: 'line',
      data: [10, 7, 11, 14, 11, 19, 31, 26, 13, 18],
      smooth: false,
      symbol: 'none',
      lineStyle: { width: 1.5 },
    },
  ],
}

export function ReportsChart() {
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
      className="dashboard-report-chart"
      ref={attachChart}
      role="img"
      aria-label="Gráfico de leituras de temperatura, umidade do ar e umidade do solo"
    />
  )
}
