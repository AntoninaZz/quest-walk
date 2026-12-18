import type { QuestColor, QuestDto, StepDto, StepType } from '@quest/shared'

export interface QuestProps {
  quest: QuestDto
}

export interface QuestSettingsFormEmits {
  previewColor: [color: QuestColor]
}

export interface StepCardProps {
  questId: string
  step: StepDto
  isFirst: boolean
  isLast: boolean
}

export interface StepCardEmits {
  edit: [step: StepDto]
  delete: [step: StepDto]
  move: [step: StepDto, offset: number]
}

export interface StepImageProps {
  questId: string
  step: StepDto
}

export interface HintFormValues {
  text: string
  unlockAfterMin: number | null
}

// Durations are edited in minutes and stored in seconds.
export interface StepFormValues {
  type: StepType
  question: string
  answers: string[]
  fuzzy: boolean
  timeLimitMin: number | null
  maxAttempts: number | null
  points: number
  wrongPenalty: number
  hints: HintFormValues[]
}
