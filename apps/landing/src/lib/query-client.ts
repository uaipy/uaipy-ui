import { QueryClient } from '@tanstack/react-query'

/** Intervalo de atualização dos dados da API (ms). */
export const REFETCH_INTERVAL = 6_000

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Revalida a cada 6s; o structural sharing evita re-render quando nada mudou.
      refetchInterval: REFETCH_INTERVAL,
      staleTime: REFETCH_INTERVAL,
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
})
