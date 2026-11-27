export function ReportSummary({ rows }: { rows: [label: string, value: string][] }) {
  return (
    <aside className="dashboard-report-summary" aria-labelledby="report-summary-title">
      <h3 id="report-summary-title">Resumo de atividade</h3>
      <dl>
        {rows.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    </aside>
  )
}
