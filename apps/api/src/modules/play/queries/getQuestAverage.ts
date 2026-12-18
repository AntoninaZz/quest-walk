import { sql } from 'drizzle-orm'
import { PlayStatus, type QuestAverageDto } from '@quest/shared'
import type { Db, SqlRow } from '../../../db/client.ts'

export default async function getQuestAverage(db: Db, questId: string): Promise<QuestAverageDto> {
  const [row] = await db.execute<SqlRow<QuestAverageDto>>(sql`
    SELECT count(*)::int AS "playerCount",
      COALESCE(round(avg(score)), 0)::int AS "avgScore",
      COALESCE(round(avg(duration_sec)), 0)::int AS "avgDurationSec"
    FROM plays
    WHERE quest_id = ${questId} AND status = ${PlayStatus.Completed}
  `)
  return row ?? { playerCount: 0, avgScore: 0, avgDurationSec: 0 }
}
