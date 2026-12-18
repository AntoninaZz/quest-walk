import type { QuestDto, StepDto } from '@quest/shared'
import { publicImageUrl } from '../../lib/storage.ts'
import type { AuthorQuestRow, StepRow } from './queries/getAuthorQuest.ts'

export function toStepDto(env: Env, { imageKey, ...step }: StepRow): StepDto {
  return { ...step, imageUrl: publicImageUrl(env, imageKey) }
}

export function toQuestDto(env: Env, quest: AuthorQuestRow): QuestDto {
  return { ...quest, steps: quest.steps.map(step => toStepDto(env, step)) }
}
