import { eq } from 'drizzle-orm'
import type { SettingsDto } from '@quest/shared'
import type { Db } from '../../../db/client.ts'
import { settings } from '../../../db/schema.ts'

export default async function getSettings(db: Db): Promise<SettingsDto> {
  const [row] = await db
    .select({
      abandonedPlayRetentionDays: settings.abandonedPlayRetentionDays,
      completedPlayRetentionDays: settings.completedPlayRetentionDays,
      maxQuestsPerUser: settings.maxQuestsPerUser
    })
    .from(settings)
    .where(eq(settings.id, 1))
  if (!row) throw new Error('Settings row is missing; run the migrations')
  return row
}
