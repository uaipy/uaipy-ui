import useSWR from 'swr'
import type { ApiRootEntity } from '../entities/api-root'
import { landingService } from '../services/landing-service'

export function useApiStatus() {
  return useSWR<ApiRootEntity>('landing-api-root', landingService.getPlatformStatus, {
    revalidateOnFocus: false,
  })
}
