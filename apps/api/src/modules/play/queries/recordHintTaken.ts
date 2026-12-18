import { and, eq, sql } from 'drizzle-orm'
import { ErrorCode } from '@quest/shared'
import type { Db } from '../../../db/client.ts'
import { plays } from '../../../db/schema.ts'
import { AppError } from '../../../lib/errors.ts'
import type { LoadedPlay } from './loadPlay.ts'
import samePlayStep from './samePlayStep.ts'

// `hints_taken` in WHERE makes a double click reveal one hint, not two.
export default async function recordHintTaken(db: Db, play: LoadedPlay): Promise<void> {
  const [updated] = await db
    .update(plays)
    .set({ hintsTaken: sql`${plays.hintsTaken} + 1` })
    .where(and(samePlayStep(play), eq(plays.hintsTaken, play.hintsTaken)))
    .returning({ id: plays.id })
  if (!updated) throw new AppError(ErrorCode.PlayStateChanged, 409)
}
