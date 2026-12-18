import { count, eq } from 'drizzle-orm'
import { ErrorCode, LIMITS, type StepInput } from '@quest/shared'
import type { Tx } from '../../../db/client.ts'
import { steps } from '../../../db/schema.ts'
import { AppError } from '../../../lib/errors.ts'

// Caller must hold the quest lock (`lockAuthorQuest`) so positions stay contiguous.
export default async function insertStep(tx: Tx, questId: string, input: StepInput) {
  const [{ total } = { total: 0 }] = await tx.select({ total: count() }).from(steps).where(eq(steps.questId, questId))
  if (total >= LIMITS.stepsMax) throw new AppError(ErrorCode.StepLimitReached, 409)

  const [step] = await tx
    .insert(steps)
    .values({ ...input, questId, position: total })
    .returning({ id: steps.id, position: steps.position })
  if (!step) throw new Error('Step was not created')
  return step
}
