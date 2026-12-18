import { and, asc, desc, eq } from 'drizzle-orm'
import { PlayStatus } from '@quest/shared'
import type { Db } from '../../../db/client.ts'
import { plays } from '../../../db/schema.ts'

const TOP_SIZE = 3

// Reads only the first TOP_SIZE rows of `plays_leaderboard_idx`, so the cost doesn't grow with the player count.
export default async function findTopRank(db: Db, questId: string, playId: string): Promise<number | null> {
  const top = await db
    .select({ id: plays.id })
    .from(plays)
    .where(and(eq(plays.questId, questId), eq(plays.status, PlayStatus.Completed), eq(plays.isRanked, true)))
    .orderBy(desc(plays.score), asc(plays.durationSec), asc(plays.id))
    .limit(TOP_SIZE)
  const index = top.findIndex(play => play.id === playId)
  return index === -1 ? null : index + 1
}
