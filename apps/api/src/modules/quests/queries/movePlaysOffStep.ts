import { and, eq, sql } from 'drizzle-orm'
import { PlayStatus } from '@quest/shared'
import type { Tx } from '../../../db/client.ts'
import { plays } from '../../../db/schema.ts'

// Players standing on a step that is about to be deleted continue with the next one, on a fresh timer.
// With no next step `current_step_id` becomes NULL, and the play finishes on its next read.
export default async function movePlaysOffStep(tx: Tx, questId: string, stepId: string): Promise<void> {
  await tx
    .update(plays)
    .set({
      currentStepId: sql`(
        SELECT next.id FROM steps next, steps deleted
        WHERE deleted.id = ${stepId} AND deleted.quest_id = ${questId}
          AND next.quest_id = ${questId} AND next.position > deleted.position
        ORDER BY next.position LIMIT 1
      )`,
      attempts: 0,
      hintsTaken: 0,
      stepStartedAt: sql`now()`
    })
    .where(and(eq(plays.questId, questId), eq(plays.currentStepId, stepId), eq(plays.status, PlayStatus.InProgress)))
}
