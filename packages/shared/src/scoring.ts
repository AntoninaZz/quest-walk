import { SPEED_BONUS_WINDOW_SEC, StepType } from './constants.ts'

export interface StepScoreInput {
  type: StepType
  points: number
  wrongPenalty: number
  wrongAttempts: number
  elapsedSec: number
  timeLimitSec: number | null
}

// Logic steps earn up to `points` extra, decaying linearly to zero over the time limit (or a default window).
export function speedBonus(points: number, elapsedSec: number, timeLimitSec: number | null): number {
  const window = timeLimitSec ?? SPEED_BONUS_WINDOW_SEC
  return Math.round(points * Math.max(0, 1 - elapsedSec / window))
}

export function calculateStepPoints(input: StepScoreInput): number {
  const bonus = input.type === StepType.Logic ? speedBonus(input.points, input.elapsedSec, input.timeLimitSec) : 0
  return Math.max(0, input.points + bonus - input.wrongPenalty * input.wrongAttempts)
}
