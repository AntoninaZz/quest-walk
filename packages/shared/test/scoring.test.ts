import { describe, expect, it } from 'vitest'
import { StepType } from '../src/constants.ts'
import { calculateStepPoints, speedBonus } from '../src/scoring.ts'

const base = { points: 100, wrongPenalty: 10, wrongAttempts: 0, elapsedSec: 0, timeLimitSec: null }

describe('speedBonus', () => {
  it('decays linearly over the time limit', () => {
    expect(speedBonus(100, 0, 60)).toBe(100)
    expect(speedBonus(100, 30, 60)).toBe(50)
    expect(speedBonus(100, 90, 60)).toBe(0)
  })

  it('falls back to the default window without a time limit', () => {
    expect(speedBonus(100, 300, null)).toBe(50)
  })
})

describe('calculateStepPoints', () => {
  it('rewards speed only on logic steps', () => {
    expect(calculateStepPoints({ ...base, type: StepType.Logic })).toBe(200)
    expect(calculateStepPoints({ ...base, type: StepType.Walking })).toBe(100)
  })

  it('subtracts wrong attempts and never goes below zero', () => {
    expect(calculateStepPoints({ ...base, type: StepType.Walking, wrongAttempts: 3 })).toBe(70)
    expect(calculateStepPoints({ ...base, type: StepType.Walking, wrongAttempts: 20 })).toBe(0)
  })
})
