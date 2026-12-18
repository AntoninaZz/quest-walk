import { eq, sql } from 'drizzle-orm'
import type { SettingsDto, SettingsInput } from '@quest/shared'
import type { Db } from '../../../db/client.ts'
import { settings } from '../../../db/schema.ts'

export default async function updateSettings(db: Db, input: SettingsInput, updatedBy: string): Promise<SettingsDto> {
  const [row] = await db
    .update(settings)
    .set({ ...input, updatedBy, updatedAt: sql`now()` })
    .where(eq(settings.id, 1))
    .returning({
      abandonedPlayRetentionDays: settings.abandonedPlayRetentionDays,
      completedPlayRetentionDays: settings.completedPlayRetentionDays,
      maxQuestsPerUser: settings.maxQuestsPerUser
    })
  if (!row) throw new Error('Settings row is missing; run the migrations')
  return row
}
