import { useSyncExternalStore } from 'react'
import type { components } from '../types/api.gen'

export type SessionUser = components['schemas']['AuthUser']
export interface Session {
  token: string
  user: SessionUser
}

const STORAGE_KEY = 'uaipy.session'
const listeners = new Set<() => void>()

function read(): Session | null {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY)
    return raw ? (JSON.parse(raw) as Session) : null
  } catch {
    return null
  }
}

let current: Session | null = read()

function emit() {
  listeners.forEach((listener) => listener())
}

export const sessionStore = {
  get: () => current,
  set(session: Session) {
    current = session
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(session))
    } catch {
      // Storage indisponível (modo privado): a sessão vive apenas em memória.
    }
    emit()
  },
  clear() {
    current = null
    try {
      sessionStorage.removeItem(STORAGE_KEY)
    } catch {
      // ignore
    }
    emit()
  },
  subscribe(listener: () => void) {
    listeners.add(listener)
    return () => listeners.delete(listener)
  },
}

export function useSession() {
  return useSyncExternalStore(sessionStore.subscribe, sessionStore.get, () => null)
}
