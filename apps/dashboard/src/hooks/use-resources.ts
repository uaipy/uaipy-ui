import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  actorsService,
  devicesService,
  publicDataService,
  projectsService,
  readingsService,
  type CreateActorInput,
  type CreateDeviceInput,
  type CreateProjectInput,
  type UpdateActorInput,
  type UpdateDeviceInput,
  type UpdateProjectInput,
} from '../services/resources-service'

/** Intervalo das telas "ao vivo" (dados públicos). */
export const LIVE_REFETCH_MS = 5_000

export const resourceKeys = {
  projects: ['projects'] as const,
  devices: (projectId?: string) => ['devices', projectId ?? 'all'] as const,
  actors: (deviceId: string) => ['actors', deviceId] as const,
}

/** `enabled: false` evita chamadas que dariam 403 (contas entusiasta). */
export function useProjects({ enabled = true }: { enabled?: boolean } = {}) {
  return useQuery({
    queryKey: resourceKeys.projects,
    queryFn: () => projectsService.list(),
    enabled,
  })
}

export function useDevices(projectId?: string, { enabled = true }: { enabled?: boolean } = {}) {
  return useQuery({
    queryKey: resourceKeys.devices(projectId),
    queryFn: () => devicesService.list(projectId),
    enabled,
  })
}

export function usePublicProjects() {
  return useQuery({
    queryKey: ['public-projects'],
    queryFn: () => publicDataService.list(),
    refetchInterval: LIVE_REFETCH_MS,
    refetchIntervalInBackground: true,
    staleTime: 0,
  })
}

export function useActors(deviceId: string | undefined) {
  return useQuery({
    queryKey: resourceKeys.actors(deviceId ?? ''),
    queryFn: () => actorsService.list(deviceId!),
    enabled: !!deviceId,
  })
}

export function useProjectSeries(projectId: string | undefined, start?: string) {
  return useQuery({
    queryKey: ['series', projectId, start ?? 'all'],
    queryFn: () => readingsService.projectSeries(projectId!, { start }),
    enabled: !!projectId,
  })
}

/** Mutations invalidam a lista afetada para a UI refletir o estado do backend. */
export function useProjectMutations() {
  const queryClient = useQueryClient()
  const invalidate = () => queryClient.invalidateQueries({ queryKey: resourceKeys.projects })
  return {
    create: useMutation({
      mutationFn: (input: CreateProjectInput) => projectsService.create(input),
      onSuccess: invalidate,
    }),
    update: useMutation({
      mutationFn: ({ id, input }: { id: string; input: UpdateProjectInput }) =>
        projectsService.update(id, input),
      onSuccess: invalidate,
    }),
    remove: useMutation({
      mutationFn: (id: string) => projectsService.remove(id),
      onSuccess: () => {
        invalidate()
        queryClient.invalidateQueries({ queryKey: ['devices'] })
      },
    }),
  }
}

export function useDeviceMutations() {
  const queryClient = useQueryClient()
  const invalidate = () => queryClient.invalidateQueries({ queryKey: ['devices'] })
  return {
    create: useMutation({
      mutationFn: (input: CreateDeviceInput) => devicesService.create(input),
      onSuccess: invalidate,
    }),
    update: useMutation({
      mutationFn: ({ id, input }: { id: string; input: UpdateDeviceInput }) =>
        devicesService.update(id, input),
      onSuccess: invalidate,
    }),
    remove: useMutation({
      mutationFn: (id: string) => devicesService.remove(id),
      onSuccess: invalidate,
    }),
  }
}

export function useActorMutations(deviceId: string) {
  const queryClient = useQueryClient()
  const invalidate = () =>
    queryClient.invalidateQueries({ queryKey: resourceKeys.actors(deviceId) })
  return {
    create: useMutation({
      mutationFn: (input: Omit<CreateActorInput, 'device_id'>) =>
        actorsService.create({ ...input, device_id: deviceId }),
      onSuccess: invalidate,
    }),
    /** Aplica a mesma alteração a todos os ids do sensor (inclui duplicados). */
    update: useMutation({
      mutationFn: ({ ids, input }: { ids: string[]; input: UpdateActorInput }) =>
        Promise.all(ids.map((id) => actorsService.update(id, input))),
      onSuccess: () => {
        invalidate()
        queryClient.invalidateQueries({ queryKey: ['series'] })
        queryClient.invalidateQueries({ queryKey: ['public-projects'] })
      },
    }),
    remove: useMutation({
      mutationFn: (ids: string[]) => Promise.all(ids.map((id) => actorsService.remove(id))),
      onSuccess: invalidate,
    }),
  }
}
