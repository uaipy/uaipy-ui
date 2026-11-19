import { QueryClient } from '@tanstack/react-query'
import { ApiError } from '../services/api-client'

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Erros 4xx (sem permissão, não encontrado) não melhoram com nova tentativa.
      retry: (failureCount, error) =>
        !(error instanceof ApiError && error.status < 500) && failureCount < 2,
      refetchOnWindowFocus: false,
    },
  },
})
