import { and, eq } from 'drizzle-orm'
import type { StepInput } from '@quest/shared'
import type { Tx } from '../../../db/client.ts'
import { steps } from '../../../db/schema.ts'
import { notFound } from '../../../lib/errors.ts'

export default async function updateStep(tx: Tx, questId: string, stepId: string, input: StepInput) {
  const [step] = await tx
    .update(steps)
    .set(input)
    .where(and(eq(steps.id, stepId), eq(steps.questId, questId)))
    .returning({ id: steps.id, position: steps.position })
  if (!step) throw notFound()
  return step
}
