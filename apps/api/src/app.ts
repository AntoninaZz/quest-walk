import { Hono } from 'hono'
import { secureHeaders } from 'hono/secure-headers'
import { ErrorCode, type ApiErrorDto } from '@quest/shared'
import type { AppEnv } from './env.ts'
import { AppError } from './lib/errors.ts'
import { logger } from './lib/logger.ts'
import { dbMiddleware } from './middleware/db.ts'
import { sessionMiddleware } from './middleware/session.ts'
import { adminRoutes } from './modules/admin/routes.ts'
import { authRoutes } from './modules/auth/routes.ts'
import { playRoutes } from './modules/play/routes.ts'
import { questRoutes } from './modules/quests/routes.ts'

export const app = new Hono<AppEnv>()
  .basePath('/api')
  .use(secureHeaders())
  .use(dbMiddleware)
  .use(sessionMiddleware)
  .route('/auth', authRoutes)
  .route('/quests', questRoutes)
  .route('/play', playRoutes)
  .route('/admin', adminRoutes)

app.notFound(c => c.json<ApiErrorDto>({ error: ErrorCode.NotFound }, 404))

app.onError((error, c) => {
  if (error instanceof AppError) return c.json<ApiErrorDto>({ error: error.code }, error.status)
  logger.error(error, '[unhandled]', { method: c.req.method, path: c.req.path })
  return c.json<ApiErrorDto>({ error: ErrorCode.ServerError }, 500)
})
