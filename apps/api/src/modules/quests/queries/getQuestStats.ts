import { sql } from 'drizzle-orm'
import { PlayStatus, StepOutcome, type QuestStatsDto, type StepStatsDto } from '@quest/shared'
import type { Db, SqlRow } from '../../../db/client.ts'

type Totals = Omit<QuestStatsDto, 'steps'>

export default async function getQuestStats(db: Db, questId: string): Promise<QuestStatsDto> {
  const [totalsRows, steps] = await Promise.all([
    db.execute<SqlRow<Totals>>(sql`
      SELECT
        count(*)::int AS started,
        (count(*) FILTER (WHERE status = ${PlayStatus.Completed}))::int AS completed,
        COALESCE(round(avg(score) FILTER (WHERE status = ${PlayStatus.Completed})), 0)::int AS "avgScore",
        COALESCE(round(avg(duration_sec) FILTER (WHERE status = ${PlayStatus.Completed})), 0)::int AS "avgDurationSec"
      FROM plays
      WHERE quest_id = ${questId}
    `),
    db.execute<SqlRow<StepStatsDto>>(sql`
      SELECT s.id AS "stepId", s.position, left(s.question, 120) AS question,
        count(ps.play_id)::int AS reached,
        (count(*) FILTER (WHERE ps.outcome = ${StepOutcome.Solved}))::int AS solved,
        (count(*) FILTER (WHERE ps.outcome = ${StepOutcome.Timeout}))::int AS "timedOut",
        (count(*) FILTER (WHERE ps.outcome = ${StepOutcome.AttemptsExhausted}))::int AS "attemptsExhausted",
        COALESCE(round(avg(ps.wrong_attempts), 1), 0)::float AS "avgWrong",
        COALESCE(round(avg(ps.hints_used), 1), 0)::float AS "avgHints",
        COALESCE(round(avg(ps.duration_sec)), 0)::int AS "avgDurationSec"
      FROM steps s
      LEFT JOIN play_steps ps ON ps.step_id = s.id
      WHERE s.quest_id = ${questId}
      GROUP BY s.id
      ORDER BY s.position
    `)
  ])
  const totals = totalsRows[0] ?? { started: 0, completed: 0, avgScore: 0, avgDurationSec: 0 }
  return { ...totals, steps: [...steps] }
}
