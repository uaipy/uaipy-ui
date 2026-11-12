import { spawnSync } from 'node:child_process'

const result = spawnSync('pnpm', ['audit', '--json'], { encoding: 'utf8' })

if (!result.stdout) {
  console.error(result.stderr || 'Não foi possível executar a auditoria de dependências.')
  process.exit(1)
}

let report
try {
  report = JSON.parse(result.stdout)
} catch {
  console.error('A saída do pnpm audit não é um JSON válido.')
  process.exit(1)
}

const advisories = Object.values(report.advisories ?? {})
const blocking = advisories.filter(({ severity }) => ['high', 'critical'].includes(severity))

if (advisories.length === 0) {
  console.log('Nenhuma vulnerabilidade encontrada.')
  process.exit(0)
}

for (const advisory of advisories) {
  console.log(`[${advisory.severity}] ${advisory.module_name}: ${advisory.title}`)
}

if (blocking.length > 0) {
  console.error('A auditoria encontrou vulnerabilidades high/critical.')
  process.exit(1)
}

console.warn(
  'Apenas vulnerabilidades abaixo de high foram encontradas; revisar e atualizar dependências.',
)
