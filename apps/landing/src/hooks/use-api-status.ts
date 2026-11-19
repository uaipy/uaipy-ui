import { useQuery } from '@tanstack/react-query'
import type { ApiRootEntity } from '../entities/api-root'
import { landingService } from '../services/landing-service'

export function useApiStatus() {
  return useQuery<ApiRootEntity>({
    queryKey: ['landing-api-root'],
    queryFn: landingService.getPlatformStatus,
  })
}
