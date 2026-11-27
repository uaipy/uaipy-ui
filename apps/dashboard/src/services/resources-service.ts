import type { components } from '../types/api.gen'
import { api, unwrap } from './api-client'
import { groupActors, mergePublicProject, mergeReadings } from '../lib/merge-actors'

type Schemas = components['schemas']
export type Project = Schemas['Project']
export type Device = Schemas['Device']
export type Actor = Schemas['Actor']
export type ActorData = Schemas['ActorData']
export type CreateProjectInput = Schemas['CreateProjectRequest']
export type UpdateProjectInput = Schemas['UpdateProjectRequest']
export type CreateDeviceInput = Schemas['CreateDeviceRequest']
export type UpdateDeviceInput = Schemas['UpdateDeviceRequest']
export type CreateActorInput = Schemas['CreateActorRequest']
export type UpdateActorInput = Schemas['UpdateActorRequest']
export type UpdateUserInput = Schemas['UpdateUserRequest']
export type PublicProject = Schemas['PublicProjectData']

const id = (value: string) => ({ path: { id: value } })

export const projectsService = {
  async list(search?: string) {
    // Sem paginação na UI por enquanto: busca um lote grande de uma vez.
    const body = await unwrap(api.GET('/projects', { params: { query: { limit: 100, search } } }))
    return body.data
  },
  async create(input: CreateProjectInput) {
    return (await unwrap(api.POST('/projects', { body: input }))).data.project
  },
  async update(projectId: string, input: UpdateProjectInput) {
    const body = await unwrap(api.PUT('/projects/{id}', { params: id(projectId), body: input }))
    return body.data.project
  },
  async remove(projectId: string) {
    await unwrap(api.DELETE('/projects/{id}', { params: id(projectId) }))
  },
}

export const devicesService = {
  async list(projectId?: string) {
    const body = await unwrap(api.GET('/devices', { params: { query: { projectId } } }))
    return body.data.devices
  },
  async create(input: CreateDeviceInput) {
    return (await unwrap(api.POST('/devices', { body: input }))).data
  },
  async update(deviceId: string, input: UpdateDeviceInput) {
    return (await unwrap(api.PUT('/devices/{id}', { params: id(deviceId), body: input }))).data
  },
  async remove(deviceId: string) {
    await unwrap(api.DELETE('/devices/{id}', { params: id(deviceId) }))
  },
}

export const usersService = {
  /** A API aceita só nome e e-mail (UpdateUserRequest). */
  async update(userId: string, input: UpdateUserInput) {
    return (await unwrap(api.PUT('/users/{id}', { params: id(userId), body: input }))).data.user
  },
}

type Range = { start?: string; end?: string }

export const readingsService = {
  /** Séries de cada sensor de um dispositivo (sensores → leituras, em paralelo). */
  async deviceSeries(device: Device, range?: Range) {
    // Sensores duplicados (mesmo nome) viram uma série só, com as leituras de todos.
    const groups = groupActors(await actorsService.list(device.id))
    return Promise.all(
      groups.map(async ({ actor, ids }) => ({
        actor,
        device,
        readings: mergeReadings(
          await Promise.all(ids.map((actorId) => actorsService.readings(actorId, range))),
        ),
      })),
    )
  },
  /** Séries de todos os sensores de um projeto. */
  async projectSeries(projectId: string, range?: Range) {
    const devices = await devicesService.list(projectId)
    const perDevice = await Promise.all(
      devices.map((device) => readingsService.deviceSeries(device, range)),
    )
    return { devices, series: perDevice.flat() }
  },
}

export const actorsService = {
  async list(deviceId: string) {
    const body = await unwrap(api.GET('/actors', { params: { query: { device_id: deviceId } } }))
    return body.data.actors
  },
  async create(input: CreateActorInput) {
    return (await unwrap(api.POST('/actors', { body: input }))).data.actor
  },
  async update(actorId: string, input: UpdateActorInput) {
    const body = await unwrap(api.PUT('/actors/{id}', { params: id(actorId), body: input }))
    return body.data.actor
  },
  async remove(actorId: string) {
    await unwrap(api.DELETE('/actors/{id}', { params: id(actorId) }))
  },
  async readings(actorId: string, range?: { start?: string; end?: string }) {
    const body = await unwrap(
      api.GET('/actors/{id}/data', {
        params: { ...id(actorId), query: { start_date: range?.start, end_date: range?.end } },
      }),
    )
    return body.data.data
  },
}

/** Leituras por sensor pedidas ao endpoint público (máx. 1000 na API). */
export const PUBLIC_READINGS_LIMIT = 60

export const publicDataService = {
  /** Projetos públicos com leituras (sem exigir perfil cientista). */
  async list(limit = PUBLIC_READINGS_LIMIT) {
    const body = await unwrap(api.GET('/general/projects/data', { params: { query: { limit } } }))
    return { ...body.data, projects: body.data.projects.map(mergePublicProject) }
  },
}
