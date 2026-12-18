import type { UserRole } from '@quest/shared'
import type { Db } from './db/client.ts'

export interface SessionUser {
  id: string
  email: string
  name: string
  role: UserRole
}

export interface AppEnv {
  Bindings: Env
  Variables: {
    db: Db
    user: SessionUser | null
    playerId: string
  }
}
