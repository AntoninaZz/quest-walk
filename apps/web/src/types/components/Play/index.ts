import type { PlayResultDto, PlayStateDto, PlayStepDto, PublicQuestDto } from '@quest/shared'

export interface PlayIntroCardProps {
  quest: PublicQuestDto
}

export interface PlayProgressProps {
  state: PlayStateDto
  timeLeftSec: number | null
}

export interface StepQuestionProps {
  step: PlayStepDto
}

export interface HintsPanelProps {
  playId: string
  step: PlayStepDto
  nextHintInSec: number | null
}

export interface AnswerFormProps {
  slug: string
  playId: string
  step: PlayStepDto
}

export interface ResultCardProps {
  result: PlayResultDto
}
