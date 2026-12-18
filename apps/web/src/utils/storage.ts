import type { StorageKey } from '@/constants'

// localStorage can throw in private mode or when site data is blocked; preferences are best-effort.
export function readStorage(key: StorageKey): string | null {
  try {
    return localStorage.getItem(key)
  } catch (error) {
    console.warn('localStorage read failed', error)
    return null
  }
}

export function writeStorage(key: StorageKey, value: string): void {
  try {
    localStorage.setItem(key, value)
  } catch (error) {
    console.warn('localStorage write failed', error)
  }
}
