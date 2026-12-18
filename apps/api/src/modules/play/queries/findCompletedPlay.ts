import { and, eq } from 'drizzle-orm'
import { PlayStatus } from '@quest/shared'
import type { Db } from '../../../db/client.ts'
import { plays, quests } from '../../../db/schema.ts'

export default async function findCompletedPlay(db: Db, playId: string, playerId: string) {
  const [play] = await db
    .select({
      id: plays.id,
      questId: plays.questId,
      nickname: plays.nickname,
      score: plays.score,
      durationSec: plays.durationSec,
      wrongAttempts: plays.wrongAttempts,
      isRanked: plays.isRanked,
      slug: quests.slug,
      color: quests.color,
      questTitle: quests.title,
      outroText: quests.outroText,
      showStats: quests.showStats,
      showTop3: quests.showTop3
    })
    .from(plays)
    .innerJoin(quests, eq(quests.id, plays.questId))
    .where(and(eq(plays.id, playId), eq(plays.playerId, playerId), eq(plays.status, PlayStatus.Completed)))
    .limit(1)
  return play ?? null
}
