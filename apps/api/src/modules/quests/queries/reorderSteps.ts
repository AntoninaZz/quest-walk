import { count, eq, sql } from 'drizzle-orm'
import { ErrorCode } from '@quest/shared'
import type { Tx } from '../../../db/client.ts'
import { steps } from '../../../db/schema.ts'
import { AppError } from '../../../lib/errors.ts'

// Caller must hold the quest lock. `stepIds` must list every step of the quest exactly once.
export default async function reorderSteps(tx: Tx, questId: string, stepIds: string[]): Promise<void> {
  const [{ total } = { total: 0 }] = await tx.select({ total: count() }).from(steps).where(eq(steps.questId, questId))
  if (total !== stepIds.length || new Set(stepIds).size !== stepIds.length) {
    throw new AppError(ErrorCode.ValidationFailed, 400)
  }

  const ids = sql.join(
    stepIds.map(id => sql`${id}`),
    sql`, `
  )
  const updated = await tx.execute<{ id: string }>(sql`
    UPDATE steps s SET position = o.ordinality - 1
    FROM unnest(ARRAY[${ids}]::uuid[]) WITH ORDINALITY AS o(id, ordinality)
    WHERE s.id = o.id AND s.quest_id = ${questId}
    RETURNING s.id
  `)
  if (updated.length !== stepIds.length) throw new AppError(ErrorCode.ValidationFailed, 400)
}
