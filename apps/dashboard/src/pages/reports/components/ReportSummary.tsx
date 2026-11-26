const rows = [
  ['Projeto', 'CTD Sul de Minas'],
  ['Período', 'Últimos 30 dias'],
  ['Sensores monitorados', '3'],
  ['Dispositivos conectados', '8 de 9'],
]

export function ReportSummary() {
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
