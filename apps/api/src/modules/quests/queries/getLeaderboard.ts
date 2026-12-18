import { and, asc, desc, eq } from 'drizzle-orm'
import { LIMITS, PlayStatus, type LeaderboardEntryDto } from '@quest/shared'
import type { Db } from '../../../db/client.ts'
import { plays } from '../../../db/schema.ts'

// Served by the partial index `plays_leaderboard_idx`.
export default async function getLeaderboard(db: Db, questId: string): Promise<LeaderboardEntryDto[]> {
  const rows = await db
    .select({
      playId: plays.id,
      nickname: plays.nickname,
      score: plays.score,
      durationSec: plays.durationSec,
      wrongAttempts: plays.wrongAttempts,
      finishedAt: plays.finishedAt
    })
    .from(plays)
    .where(and(eq(plays.questId, questId), eq(plays.status, PlayStatus.Completed), eq(plays.isRanked, true)))
    .orderBy(desc(plays.score), asc(plays.durationSec), asc(plays.id))
    .limit(LIMITS.leaderboardSize)

  return rows.map((row, index) => ({
    ...row,
    rank: index + 1,
    durationSec: row.durationSec ?? 0,
    finishedAt: row.finishedAt?.toISOString() ?? ''
  }))
}
