import type { Context } from 'hono'
import { createMiddleware } from 'hono/factory'
import { ErrorCode, UserRole } from '@quest/shared'
import type { AppEnv, SessionUser } from '../env.ts'
import { getCookie, PLAYER_COOKIE, SESSION_COOKIE, setPlayerCookie } from '../lib/cookies.ts'
import { sha256 } from '../lib/crypto.ts'
import { AppError } from '../lib/errors.ts'
import findSessionUser from '../modules/auth/queries/findSessionUser.ts'

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export const sessionMiddleware = createMiddleware<AppEnv>(async (c, next) => {
  const token = getCookie(c, SESSION_COOKIE)
  c.set('user', token ? await findSessionUser(c.var.db, await sha256(token)) : null)
  await next()
})

// Anonymous, device-scoped identity for players: no sign-up, but plays can't be read by someone else.
export const playerMiddleware = createMiddleware<AppEnv>(async (c, next) => {
  const cookie = getCookie(c, PLAYER_COOKIE)
  const playerId = cookie && UUID.test(cookie) ? cookie : crypto.randomUUID()
  if (playerId !== cookie) setPlayerCookie(c, playerId)
  c.set('playerId', playerId)
  await next()
})

export function requireUser(c: Context<AppEnv>): SessionUser {
  const { user } = c.var
  if (!user) throw new AppError(ErrorCode.Unauthorized, 401)
  return user
}

export function requireSuperadmin(c: Context<AppEnv>): SessionUser {
  const user = requireUser(c)
  if (user.role !== UserRole.Superadmin) throw new AppError(ErrorCode.Forbidden, 403)
  return user
}
