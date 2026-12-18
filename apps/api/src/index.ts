import { app } from './app.ts'
import { createDb } from './db/client.ts'
import { logger } from './lib/logger.ts'
import runCleanup from './modules/cleanup/runCleanup.ts'

export default {
  fetch: app.fetch,

  async scheduled(_controller, env, ctx) {
    const { db, close } = createDb(env.HYPERDRIVE.connectionString)
    try {
      await runCleanup(db)
    } catch (error) {
      logger.error(error, '[scheduled.cleanup]')
      throw error
    } finally {
      ctx.waitUntil(close())
    }
  }
} satisfies ExportedHandler<Env>
