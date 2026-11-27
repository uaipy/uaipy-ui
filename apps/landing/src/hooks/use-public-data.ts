import { useQuery } from '@tanstack/react-query'
import type { PublicProjectsData } from '../entities/public-data'
import { getPublicProjectsData } from '../services/public-data-service'

/** Demonstração ao vivo: consulta a API a cada 5 s. */
export const LIVE_REFETCH_MS = 5_000

export function usePublicData() {
  return useQuery<PublicProjectsData>({
    queryKey: ['landing-public-data'],
    queryFn: getPublicProjectsData,
    refetchInterval: LIVE_REFETCH_MS,
    refetchIntervalInBackground: true,
    staleTime: 0,
  })
}
