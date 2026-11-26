export interface HomeProject {
  name: string
  activity: string
  location: string
  owner: string
  createdAt: string
}

export interface HomeDevice {
  name: string
  kind: string
  status: string
  statusClass: 'active' | 'late' | 'offline'
  project: string
  lastUpdated: string
  ip: string
}
