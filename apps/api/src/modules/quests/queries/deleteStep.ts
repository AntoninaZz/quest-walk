import { and, eq, gt, sql } from 'drizzle-orm'
import type { Tx } from '../../../db/client.ts'
import { steps } from '../../../db/schema.ts'
import { notFound } from '../../../lib/errors.ts'
import movePlaysOffStep from './movePlaysOffStep.ts'

// Caller must hold the quest lock. Returns the removed step's image key, if any.
export default async function deleteStep(tx: Tx, questId: string, stepId: string): Promise<string | null> {
  await movePlaysOffStep(tx, questId, stepId)
  const [deleted] = await tx
    .delete(steps)
    .where(and(eq(steps.id, stepId), eq(steps.questId, questId)))
    .returning({ position: steps.position, imageKey: steps.imageKey })
  if (!deleted) throw notFound()

  await tx
    .update(steps)
    .set({ position: sql`${steps.position} - 1` })
    .where(and(eq(steps.questId, questId), gt(steps.position, deleted.position)))
  return deleted.imageKey
}
