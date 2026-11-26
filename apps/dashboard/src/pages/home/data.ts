import type { HomeDevice, HomeProject } from './types'

export const projects: HomeProject[] = [
  {
    name: 'Horta comunitária',
    activity: 'Há 40min',
    location: 'Sete Lagoas · MG',
    owner: 'Ana Clara Custodio',
    createdAt: '01 jun 2026',
  },
  {
    name: 'Estação IFTM',
    activity: 'Há 22h',
    location: 'Uberlândia · MG',
    owner: 'Marcos Vieira',
    createdAt: '28 mai 2026',
  },
  {
    name: 'Experimental 01',
    activity: 'Há 2 dias',
    location: 'Belo Horizonte · MG',
    owner: 'Renata Souza',
    createdAt: '14 mai 2026',
  },
]

export const devices: HomeDevice[] = [
  {
    name: 'Gateway IFTM',
    kind: 'Gateway LoRa',
    status: 'Ativo',
    statusClass: 'active',
    project: 'CTD Sul de Minas',
    lastUpdated: 'Há 3 min',
    ip: '192.168.1.18',
  },
  {
    name: 'CTD Esperança',
    kind: 'CTD Local',
    status: 'Atrasado',
    statusClass: 'late',
    project: 'CTD Sul de Minas',
    lastUpdated: 'Há 22h',
    ip: '192.168.1.22',
  },
  {
    name: 'Experimental 01',
    kind: 'Experimental',
    status: 'Sem conexão',
    statusClass: 'offline',
    project: 'CTD Sul de Minas',
    lastUpdated: 'Há 31h',
    ip: '192.168.1.31',
  },
  {
    name: 'Sensor de temperatura 01',
    kind: 'Sensor',
    status: 'Ativo',
    statusClass: 'active',
    project: 'Horta comunitária',
    lastUpdated: 'Há 5 min',
    ip: '192.168.1.42',
  },
]
