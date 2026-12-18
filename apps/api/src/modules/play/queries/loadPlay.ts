import { and, eq, sql } from 'drizzle-orm'
import type { Db } from '../../../db/client.ts'
import { plays, quests, steps } from '../../../db/schema.ts'

// One round trip: the play, its current step and the DB clock, so timers never depend on the worker's clock.
export default async function loadPlay(db: Db, playId: string, playerId: string) {
  const [play] = await db
    .select({
      id: plays.id,
      status: plays.status,
      questId: plays.questId,
      stepStartedAt: plays.stepStartedAt,
      attempts: plays.attempts,
      hintsTaken: plays.hintsTaken,
      score: plays.score,
      slug: quests.slug,
      color: quests.color,
      stepCount: sql<number>`(SELECT count(*)::int FROM steps s WHERE s.quest_id = ${plays.questId})`,
      elapsedSec: sql<number>`extract(epoch FROM now() - ${plays.stepStartedAt})::float`,
      serverNow: sql<string>`to_json(now())#>>'{}'`,
      step: {
        id: steps.id,
        position: steps.position,
        type: steps.type,
        question: steps.question,
        imageKey: steps.imageKey,
        answers: steps.answers,
        fuzzy: steps.fuzzy,
        timeLimitSec: steps.timeLimitSec,
        maxAttempts: steps.maxAttempts,
        points: steps.points,
        wrongPenalty: steps.wrongPenalty,
        hints: steps.hints
      }
    })
    .from(plays)
    .innerJoin(quests, eq(quests.id, plays.questId))
    .leftJoin(steps, eq(steps.id, plays.currentStepId))
    .where(and(eq(plays.id, playId), eq(plays.playerId, playerId)))
    .limit(1)
  return play ?? null
}

export type LoadedPlay = NonNullable<Awaited<ReturnType<typeof loadPlay>>>
export type LoadedStep = NonNullable<LoadedPlay['step']>
