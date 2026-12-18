import type { Context } from 'hono'
import { deleteCookie, getCookie, setCookie } from 'hono/cookie'

export const SESSION_COOKIE = 'qw_session'
export const PLAYER_COOKIE = 'qw_player'

export const SESSION_TTL_DAYS = 30
const PLAYER_TTL_DAYS = 400
const DAY_SEC = 86_400

function baseOptions(c: Context) {
  return {
    httpOnly: true,
    secure: new URL(c.req.url).protocol === 'https:',
    sameSite: 'Lax',
    path: '/'
  } as const
}

export function setSessionCookie(c: Context, token: string): void {
  setCookie(c, SESSION_COOKIE, token, { ...baseOptions(c), maxAge: SESSION_TTL_DAYS * DAY_SEC })
}

export function clearSessionCookie(c: Context): void {
  deleteCookie(c, SESSION_COOKIE, baseOptions(c))
}

export function setPlayerCookie(c: Context, playerId: string): void {
  setCookie(c, PLAYER_COOKIE, playerId, { ...baseOptions(c), maxAge: PLAYER_TTL_DAYS * DAY_SEC })
}

export { getCookie }
