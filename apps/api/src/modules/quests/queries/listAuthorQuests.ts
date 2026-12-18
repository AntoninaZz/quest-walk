import { sql } from 'drizzle-orm'
import { PlayStatus, type QuestSummaryDto } from '@quest/shared'
import type { Db, SqlRow } from '../../../db/client.ts'

interface Row extends Omit<QuestSummaryDto, 'updatedAt'> {
  updatedAt: Date | string
}

// Per-quest counters are aggregated once per CTE over the author's quests, not per row.
export default async function listAuthorQuests(db: Db, authorId: string): Promise<QuestSummaryDto[]> {
  const rows = await db.execute<SqlRow<Row>>(sql`
    WITH mine AS (
      SELECT id, slug, title, is_published, color, updated_at FROM quests WHERE author_id = ${authorId}
    ),
    step_counts AS (
      SELECT quest_id, count(*)::int AS total FROM steps WHERE quest_id IN (SELECT id FROM mine) GROUP BY quest_id
    ),
    play_counts AS (
      SELECT quest_id,
        count(*)::int AS total,
        (count(*) FILTER (WHERE status = ${PlayStatus.Completed}))::int AS completed
      FROM plays WHERE quest_id IN (SELECT id FROM mine) GROUP BY quest_id
    )
    SELECT m.id, m.slug, m.title, m.is_published AS "isPublished", m.color, m.updated_at AS "updatedAt",
      COALESCE(sc.total, 0) AS "stepCount",
      COALESCE(pc.total, 0) AS "playCount",
      COALESCE(pc.completed, 0) AS "completedCount"
    FROM mine m
    LEFT JOIN step_counts sc ON sc.quest_id = m.id
    LEFT JOIN play_counts pc ON pc.quest_id = m.id
    ORDER BY m.updated_at DESC
  `)
  return rows.map(row => ({ ...row, updatedAt: new Date(row.updatedAt).toISOString() }))
}
