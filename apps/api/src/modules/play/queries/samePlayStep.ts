import { and, eq, isNull, type SQL } from 'drizzle-orm'
import { PlayStatus } from '@quest/shared'
import { plays } from '../../../db/schema.ts'
import type { LoadedPlay } from './loadPlay.ts'

// Optimistic lock: the write applies only if the play is still on the step the request was based on.
export default function samePlayStep(play: LoadedPlay): SQL {
  const currentStep = play.step ? eq(plays.currentStepId, play.step.id) : isNull(plays.currentStepId)
  return and(eq(plays.id, play.id), eq(plays.status, PlayStatus.InProgress), currentStep)!
}
