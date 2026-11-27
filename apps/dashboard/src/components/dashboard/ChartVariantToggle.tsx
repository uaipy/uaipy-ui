import { ChartColumn, ChartLine } from 'lucide-react'

import type { ChartVariant } from './SeriesChart'

const options = [
  { value: 'line', label: 'Linha', icon: ChartLine },
  { value: 'bar', label: 'Barras', icon: ChartColumn },
] as const

/** Alterna o tipo de gráfico (linha/área ou barras). */
export function ChartVariantToggle({
  value,
  onChange,
}: {
  value: ChartVariant
  onChange: (value: ChartVariant) => void
}) {
  return (
    <div className="chart-variant-toggle" role="group" aria-label="Tipo de gráfico">
      {options.map(({ value: option, label, icon: Icon }) => (
        <button
          key={option}
          type="button"
          aria-pressed={value === option}
          onClick={() => onChange(option)}
        >
          <Icon aria-hidden="true" size={16} />
          {label}
        </button>
      ))}
    </div>
  )
}
