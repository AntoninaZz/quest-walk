import { Hono } from 'hono'
import { settingsSchema, userSearchSchema, type ResetPasswordResultDto } from '@quest/shared'
import type { AppEnv } from '../../env.ts'
import { hashPassword, randomToken } from '../../lib/crypto.ts'
import { logger } from '../../lib/logger.ts'
import { userParamSchema } from '../../lib/params.ts'
import { validate } from '../../lib/validate.ts'
import { requireSuperadmin } from '../../middleware/session.ts'
import getSettings from './queries/getSettings.ts'
import resetUserPassword from './queries/resetUserPassword.ts'
import searchUsers from './queries/searchUsers.ts'
import updateSettings from './queries/updateSettings.ts'

const TEMPORARY_PASSWORD_BYTES = 12

export const adminRoutes = new Hono<AppEnv>()
  .get('/settings', async c => {
    requireSuperadmin(c)
    return c.json(await getSettings(c.var.db))
  })

  .put('/settings', validate('json', settingsSchema), async c => {
    const admin = requireSuperadmin(c)
    return c.json(await updateSettings(c.var.db, c.req.valid('json'), admin.id))
  })

  .get('/users', validate('query', userSearchSchema), async c => {
    requireSuperadmin(c)
    return c.json(await searchUsers(c.var.db, c.req.valid('query').search))
  })

  .post('/users/:userId/reset-password', validate('param', userParamSchema), async c => {
    const admin = requireSuperadmin(c)
    const { userId } = c.req.valid('param')
    const temporaryPassword = randomToken(TEMPORARY_PASSWORD_BYTES)
    await resetUserPassword(c.var.db, userId, await hashPassword(temporaryPassword))
    logger.info('[admin.resetPassword]', { adminId: admin.id, userId })
    return c.json<ResetPasswordResultDto>({ temporaryPassword })
  })
