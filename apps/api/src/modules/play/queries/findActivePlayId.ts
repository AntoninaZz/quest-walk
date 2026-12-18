import { and, desc, eq } from 'drizzle-orm'
import { PlayStatus } from '@quest/shared'
import type { Db } from '../../../db/client.ts'
import { plays } from '../../../db/schema.ts'

export default async function findActivePlayId(db: Db, questId: string, playerId: string): Promise<string | null> {
  const [play] = await db
    .select({ id: plays.id })
    .from(plays)
    .where(and(eq(plays.questId, questId), eq(plays.playerId, playerId), eq(plays.status, PlayStatus.InProgress)))
    .orderBy(desc(plays.startedAt))
    .limit(1)
  return play?.id ?? null
}
