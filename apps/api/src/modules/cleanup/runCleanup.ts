import { sql, type SQL } from 'drizzle-orm'
import { PlayStatus } from '@quest/shared'
import type { Db } from '../../db/client.ts'
import { logger } from '../../lib/logger.ts'
import getSettings from '../admin/queries/getSettings.ts'

// Bounded batches keep each statement short and never hold long locks on `plays`.
const BATCH_SIZE = 5000
const MAX_BATCHES = 20

async function deleteInBatches(db: Db, selectIds: SQL): Promise<number> {
  let total = 0
  for (let batch = 0; batch < MAX_BATCHES; batch += 1) {
    const deleted = await db.execute(sql`DELETE FROM plays WHERE id IN (${selectIds} LIMIT ${BATCH_SIZE})`)
    total += deleted.count
    if (deleted.count < BATCH_SIZE) break
  }
  return total
}

export default async function runCleanup(db: Db): Promise<void> {
  const settings = await getSettings(db)

  const expiredSessions = await db.execute(sql`DELETE FROM auth_sessions WHERE expires_at < now()`)
  const abandonedPlays = await deleteInBatches(
    db,
    sql`SELECT id FROM plays WHERE status = ${PlayStatus.InProgress}
      AND started_at < now() - make_interval(days => ${settings.abandonedPlayRetentionDays})`
  )
  const completedPlays = await deleteInBatches(
    db,
    sql`SELECT id FROM plays WHERE status = ${PlayStatus.Completed}
      AND started_at < now() - make_interval(days => ${settings.completedPlayRetentionDays})`
  )

  logger.info('[cleanup]', { expiredSessions: expiredSessions.count, abandonedPlays, completedPlays })
}
