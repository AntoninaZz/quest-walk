import { createMiddleware } from 'hono/factory'
import { createDb } from '../db/client.ts'
import type { AppEnv } from '../env.ts'

export const dbMiddleware = createMiddleware<AppEnv>(async (c, next) => {
  const { db, close } = createDb(c.env.HYPERDRIVE.connectionString)
  c.set('db', db)
  try {
    await next()
  } finally {
    c.executionCtx.waitUntil(close())
  }
})
