import { and, eq, sql } from 'drizzle-orm'
import { ErrorCode } from '@quest/shared'
import type { Db } from '../../../db/client.ts'
import { plays } from '../../../db/schema.ts'
import { AppError } from '../../../lib/errors.ts'
import type { LoadedPlay } from './loadPlay.ts'
import samePlayStep from './samePlayStep.ts'

export default async function recordWrongAttempt(db: Db, play: LoadedPlay): Promise<void> {
  const [updated] = await db
    .update(plays)
    .set({ attempts: sql`${plays.attempts} + 1`, wrongAttempts: sql`${plays.wrongAttempts} + 1` })
    .where(and(samePlayStep(play), eq(plays.attempts, play.attempts)))
    .returning({ id: plays.id })
  if (!updated) throw new AppError(ErrorCode.PlayStateChanged, 409)
}
