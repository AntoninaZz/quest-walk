import { Hono, type Context } from 'hono'
import {
  changePasswordSchema,
  ErrorCode,
  isPasswordSimilarToEmail,
  loginSchema,
  registerSchema,
  updateProfileSchema,
  type UserDto
} from '@quest/shared'
import type { Db } from '../../db/client.ts'
import type { AppEnv, SessionUser } from '../../env.ts'
import { clearSessionCookie, getCookie, SESSION_COOKIE, setSessionCookie } from '../../lib/cookies.ts'
import { hashPassword, randomToken, sha256, verifyPassword } from '../../lib/crypto.ts'
import { AppError } from '../../lib/errors.ts'
import { validate } from '../../lib/validate.ts'
import { assertRateLimit, rateLimit } from '../../middleware/rateLimit.ts'
import { requireUser } from '../../middleware/session.ts'
import changeUserPassword from './queries/changeUserPassword.ts'
import findUserByEmail from './queries/findUserByEmail.ts'
import findUserPasswordHash from './queries/findUserPasswordHash.ts'
import insertUser from './queries/insertUser.ts'
import { deleteSession, insertSession } from './queries/sessions.ts'
import updateUserName from './queries/updateUserName.ts'

let dummyHash: Promise<string> | undefined

function toUserDto({ id, email, name, role }: SessionUser): UserDto {
  return { id, email, name, role }
}

async function startSession(c: Context<AppEnv>, db: Db, userId: string): Promise<void> {
  const token = randomToken()
  await insertSession(db, await sha256(token), userId)
  setSessionCookie(c, token)
}

export const authRoutes = new Hono<AppEnv>()
  // A guest gets `null`, not 401: "not signed in" is a normal state for the SPA, not an error.
  .get('/me', c => c.json<UserDto | null>(c.var.user && toUserDto(c.var.user)))

  .put('/me', validate('json', updateProfileSchema), async c => {
    const user = requireUser(c)
    return c.json(toUserDto(await updateUserName(c.var.db, user.id, c.req.valid('json').name)))
  })

  .put('/me/password', rateLimit('AUTH_LIMITER'), validate('json', changePasswordSchema), async c => {
    const user = requireUser(c)
    const { currentPassword, newPassword } = c.req.valid('json')
    if (!(await verifyPassword(currentPassword, await findUserPasswordHash(c.var.db, user.id)))) {
      throw new AppError(ErrorCode.WrongPassword, 400)
    }
    // Sign-up checks this inside the schema; here the email comes from the session, not the payload.
    if (isPasswordSimilarToEmail(newPassword, user.email)) throw new AppError(ErrorCode.ValidationFailed, 400)

    const sessionHash = await sha256(getCookie(c, SESSION_COOKIE) ?? '')
    await changeUserPassword(c.var.db, user.id, await hashPassword(newPassword), sessionHash)
    return c.body(null, 204)
  })

  .post('/register', rateLimit('AUTH_LIMITER'), validate('json', registerSchema), async c => {
    const { email, name, password } = c.req.valid('json')
    const user = await insertUser(c.var.db, {
      email,
      name,
      passwordHash: await hashPassword(password)
    })
    if (!user) throw new AppError(ErrorCode.EmailTaken, 409)
    await startSession(c, c.var.db, user.id)
    return c.json(toUserDto(user), 201)
  })

  .post('/login', rateLimit('AUTH_LIMITER'), validate('json', loginSchema), async c => {
    const { email, password } = c.req.valid('json')
    // Per account as well as per IP, so guessing one password from many addresses is throttled too.
    await assertRateLimit(c, 'AUTH_LIMITER', `account:${email}`)
    const user = await findUserByEmail(c.var.db, email)
    // Hash even for unknown emails so response time doesn't reveal which accounts exist.
    dummyHash ??= hashPassword(randomToken())
    const isValid = await verifyPassword(password, user?.passwordHash ?? (await dummyHash))
    if (!user || !isValid) throw new AppError(ErrorCode.InvalidCredentials, 401)
    await startSession(c, c.var.db, user.id)
    return c.json(toUserDto(user))
  })

  .post('/logout', async c => {
    const token = getCookie(c, SESSION_COOKIE)
    if (token) await deleteSession(c.var.db, await sha256(token))
    clearSessionCookie(c)
    return c.body(null, 204)
  })
