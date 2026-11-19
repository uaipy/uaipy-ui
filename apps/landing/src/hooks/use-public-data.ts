import useSWR from 'swr'
import type { PublicProjectsData } from '../entities/public-data'
import { getPublicProjectsData } from '../services/public-data-service'

export function usePublicData() {
  return useSWR<PublicProjectsData>('landing-public-data', getPublicProjectsData, {
    revalidateOnFocus: false,
    refreshInterval: 60_000,
  })
}
