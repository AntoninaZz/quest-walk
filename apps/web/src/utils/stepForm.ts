import { StepType, type StepDto, type StepInput } from '@quest/shared'
import { SECONDS_PER_MINUTE } from '@/constants'
import type { StepFormValues } from '@/types/components/QuestEditor'

const DEFAULT_POINTS = 100

const toSeconds = (minutes: number) => Math.round(minutes * SECONDS_PER_MINUTE)
const toMinutes = (seconds: number) => Math.round((seconds / SECONDS_PER_MINUTE) * 10) / 10

export function stepToFormValues(step: StepDto | null): StepFormValues {
  if (!step) {
    return {
      type: StepType.Walking,
      question: '',
      answers: [],
      fuzzy: true,
      timeLimitMin: null,
      maxAttempts: null,
      points: DEFAULT_POINTS,
      wrongPenalty: 0,
      hints: []
    }
  }
  return {
    type: step.type,
    question: step.question,
    answers: [...step.answers],
    fuzzy: step.fuzzy,
    timeLimitMin: step.timeLimitSec === null ? null : toMinutes(step.timeLimitSec),
    maxAttempts: step.maxAttempts,
    points: step.points,
    wrongPenalty: step.wrongPenalty,
    hints: step.hints.map(hint => ({ text: hint.text, unlockAfterMin: toMinutes(hint.unlockAfterSec) }))
  }
}

export function formValuesToStepInput(values: StepFormValues): StepInput {
  return {
    type: values.type,
    question: values.question,
    answers: values.answers,
    fuzzy: values.fuzzy,
    timeLimitSec: values.timeLimitMin === null ? null : toSeconds(values.timeLimitMin),
    maxAttempts: values.maxAttempts,
    points: values.points,
    wrongPenalty: values.wrongPenalty,
    hints: values.hints.map(hint => ({ text: hint.text, unlockAfterSec: toSeconds(hint.unlockAfterMin ?? 0) }))
  }
}
