/** Contrato de GET /general/projects/data (ver docs/api/openapi.yaml). */
export interface PublicReading {
  id: string
  value: number
  timestamp: string
}

export interface PublicActor {
  actorId: string
  actorName: string
  unitOfMeasurement: string
  data: PublicReading[]
}

export interface PublicDevice {
  deviceId: string
  deviceName: string
  serialNumber: string
  deviceType: 'sensor' | 'actuator' | 'gateway'
  status: 'online' | 'offline' | 'error'
  actors: PublicActor[]
}

export interface PublicProject {
  projectId: string
  projectName: string
  devices: PublicDevice[]
}

export interface PublicProjectsData {
  projects: PublicProject[]
  total: number
}
