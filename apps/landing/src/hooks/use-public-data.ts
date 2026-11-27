import { useQuery } from '@tanstack/react-query'
import type { PublicProjectsData } from '../entities/public-data'
import { getPublicProjectsData } from '../services/public-data-service'

export function usePublicData() {
  return useQuery<PublicProjectsData>({
    queryKey: ['landing-public-data'],
    queryFn: getPublicProjectsData,
  })
}
