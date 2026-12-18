import type { QuestDto, StepDto } from '@quest/shared'

export interface PrintStepProps {
  step: StepDto
  withAnswers: boolean
}

export interface PrintDocumentProps {
  quest: QuestDto
  withAnswers: boolean
}
