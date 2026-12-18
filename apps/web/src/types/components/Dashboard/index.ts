import type { QuestSummaryDto } from '@quest/shared'

export interface QuestCardProps {
  quest: QuestSummaryDto
}

export interface QuestCardEmits {
  delete: [quest: QuestSummaryDto]
}

export interface CreateQuestFormValues {
  title: string
}
