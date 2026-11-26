import { useQuery } from '@tanstack/react-query'
import type { ApiRootEntity } from '../types/api-root'
import { dashboardService } from '../services/dashboard-service'

export function useApiStatus() {
  return useQuery<ApiRootEntity>({
    queryKey: ['dashboard-api-root'],
    queryFn: dashboardService.getPlatformStatus,
    refetchOnWindowFocus: false,
  })
}
