import { useQuery } from '@tanstack/react-query'

import { devices, projects } from '../pages/home/data'

export function useDashboardProjects() {
  return useQuery({
    queryKey: ['dashboard', 'projects'],
    queryFn: () => projects,
    staleTime: Infinity,
  })
}

export function useDashboardDevices() {
  return useQuery({
    queryKey: ['dashboard', 'devices'],
    queryFn: () => devices,
    staleTime: Infinity,
  })
}
