import { Button } from '@uaipy/ui'
import { ApiError } from '../../services/api-client'

/** Estado de erro de uma query; 403 vira aviso de acesso restrito (contas entusiasta). */
export function QueryError({ error, onRetry }: { error: unknown; onRetry: () => void }) {
  if (error instanceof ApiError && error.status === 403) {
    return (
      <div className="dashboard-query-state" role="status">
        <strong>Acesso restrito a cientistas</strong>
        <p>
          Sua conta é de entusiasta. Projetos e dispositivos são gerenciados por contas de
          cientista.
        </p>
      </div>
    )
  }
  return (
    <div className="dashboard-query-state" role="alert">
      <strong>Não foi possível carregar os dados</strong>
      <p>{error instanceof Error ? error.message : 'Erro desconhecido.'}</p>
      <Button type="button" variant="ghost" onClick={onRetry}>
        Tentar novamente
      </Button>
    </div>
  )
}

export function errorMessage(error: unknown, fallback: string) {
  return error instanceof Error ? error.message : fallback
}
