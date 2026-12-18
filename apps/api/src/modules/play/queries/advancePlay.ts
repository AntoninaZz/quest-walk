import { and, eq, sql } from 'drizzle-orm'
import { ErrorCode, PlayStatus, type StepOutcome } from '@quest/shared'
import type { Tx } from '../../../db/client.ts'
import { plays, playSteps } from '../../../db/schema.ts'
import { AppError } from '../../../lib/errors.ts'
import type { LoadedPlay } from './loadPlay.ts'
import samePlayStep from './samePlayStep.ts'

interface StepCompletion {
  outcome: StepOutcome
  points: number
  newWrongAttempts: number
}

export default async function advancePlay(tx: Tx, play: LoadedPlay, completion: StepCompletion): Promise<void> {
  // The next step by the quest's current order; none left means the play is finished.
  const nextStepId = sql`(
    SELECT s.id FROM steps s
    WHERE s.quest_id = ${play.questId} AND s.position > ${play.step?.position ?? null}
    ORDER BY s.position LIMIT 1
  )`
  const [updated] = await tx
    .update(plays)
    .set({
      currentStepId: nextStepId,
      attempts: 0,
      hintsTaken: 0,
      stepStartedAt: sql`now()`,
      score: sql`${plays.score} + ${completion.points}`,
      wrongAttempts: sql`${plays.wrongAttempts} + ${completion.newWrongAttempts}`,
      status: sql`CASE WHEN ${nextStepId} IS NULL THEN ${PlayStatus.Completed}::play_status ELSE ${plays.status} END`,
      finishedAt: sql`CASE WHEN ${nextStepId} IS NULL THEN now() END`,
      durationSec: sql`CASE WHEN ${nextStepId} IS NULL THEN extract(epoch FROM now() - ${plays.startedAt})::int END`
    })
    .where(and(samePlayStep(play), eq(plays.attempts, play.attempts)))
    .returning({ id: plays.id })
  if (!updated) throw new AppError(ErrorCode.PlayStateChanged, 409)

  if (!play.step) return
  const timeLimit = play.step.timeLimitSec ?? Number.POSITIVE_INFINITY
  await tx.insert(playSteps).values({
    playId: play.id,
    stepId: play.step.id,
    outcome: completion.outcome,
    wrongAttempts: play.attempts + completion.newWrongAttempts,
    hintsUsed: play.hintsTaken,
    points: completion.points,
    durationSec: Math.round(Math.min(play.elapsedSec, timeLimit))
  })
}
