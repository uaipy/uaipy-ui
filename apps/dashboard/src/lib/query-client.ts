import { QueryClient } from '@tanstack/react-query'
import { ApiError } from '../services/api-client'

/** Intervalo de atualização dos dados da API (ms). */
export const REFETCH_INTERVAL = 6_000

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Revalida tudo a cada 6s; o structural sharing mantém as referências quando
      // nada mudou, então a UI (e os gráficos) só re-renderizam com dados novos.
      refetchInterval: REFETCH_INTERVAL,
      staleTime: REFETCH_INTERVAL,
      // Erros 4xx (sem permissão, não encontrado) não melhoram com nova tentativa.
      retry: (failureCount, error) =>
        !(error instanceof ApiError && error.status < 500) && failureCount < 2,
      refetchOnWindowFocus: false,
    },
  },
})
