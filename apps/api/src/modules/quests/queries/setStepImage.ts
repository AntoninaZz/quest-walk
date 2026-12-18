import { and, eq } from 'drizzle-orm'
import type { Tx } from '../../../db/client.ts'
import { steps } from '../../../db/schema.ts'
import { notFound } from '../../../lib/errors.ts'

// Caller must hold the quest lock. Returns the replaced image key so it can be removed from storage.
export default async function setStepImage(
  tx: Tx,
  questId: string,
  stepId: string,
  imageKey: string | null
): Promise<string | null> {
  const where = and(eq(steps.id, stepId), eq(steps.questId, questId))
  const [current] = await tx.select({ imageKey: steps.imageKey }).from(steps).where(where)
  if (!current) throw notFound()

  const [updated] = await tx.update(steps).set({ imageKey }).where(where).returning({ id: steps.id })
  if (!updated) throw notFound()
  return current.imageKey
}
