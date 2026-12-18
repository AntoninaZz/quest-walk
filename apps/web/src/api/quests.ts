import type { Ref } from 'vue'
import { useMutation, useQuery, useQueryClient } from '@tanstack/vue-query'
import type {
  CreatedDto,
  CreateQuestInput,
  LeaderboardEntryDto,
  QuestDto,
  QuestStatsDto,
  QuestSummaryDto,
  SavedStepDto,
  StepImageDto,
  UpdatedQuestDto,
  UpdateQuestInput
} from '@quest/shared'
import type { SaveStepVariables, StepImageVariables } from '@/types/api/quests'
import { api } from './index'

// Every author query lives under this prefix, so one invalidation refreshes list, editor and results.
const QUESTS_KEY = 'quests'

export function useMyQuests() {
  return useQuery({
    queryKey: [QUESTS_KEY],
    queryFn: () => api.get<QuestSummaryDto[]>('/quests')
  })
}

export function useQuest(questId: Ref<string>) {
  return useQuery({
    queryKey: [QUESTS_KEY, questId],
    queryFn: () => api.get<QuestDto>(`/quests/${questId.value}`)
  })
}

export function useLeaderboard(questId: Ref<string>) {
  return useQuery({
    queryKey: [QUESTS_KEY, questId, 'leaderboard'],
    queryFn: () => api.get<LeaderboardEntryDto[]>(`/quests/${questId.value}/leaderboard`)
  })
}

export function useQuestStats(questId: Ref<string>) {
  return useQuery({
    queryKey: [QUESTS_KEY, questId, 'stats'],
    queryFn: () => api.get<QuestStatsDto>(`/quests/${questId.value}/stats`)
  })
}

function useQuestMutation<TVariables, TResult>(mutationFn: (variables: TVariables) => Promise<TResult>) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [QUESTS_KEY] })
  })
}

export function useCreateQuest() {
  return useQuestMutation((input: CreateQuestInput) => api.post<CreatedDto>('/quests', input))
}

export function useUpdateQuest(questId: Ref<string>) {
  return useQuestMutation((input: UpdateQuestInput) => api.put<UpdatedQuestDto>(`/quests/${questId.value}`, input))
}

export function useDeleteQuest() {
  return useQuestMutation((questId: string) => api.delete(`/quests/${questId}`))
}

export function useSaveStep(questId: Ref<string>) {
  return useQuestMutation(({ stepId, input }: SaveStepVariables) =>
    stepId
      ? api.put<SavedStepDto>(`/quests/${questId.value}/steps/${stepId}`, input)
      : api.post<SavedStepDto>(`/quests/${questId.value}/steps`, input)
  )
}

export function useDeleteStep(questId: Ref<string>) {
  return useQuestMutation((stepId: string) => api.delete(`/quests/${questId.value}/steps/${stepId}`))
}

export function useReorderSteps(questId: Ref<string>) {
  return useQuestMutation((stepIds: string[]) => api.put<void>(`/quests/${questId.value}/step-order`, { stepIds }))
}

export function useUploadStepImage(questId: Ref<string>) {
  return useQuestMutation(({ stepId, file }: StepImageVariables) =>
    api.put<StepImageDto>(`/quests/${questId.value}/steps/${stepId}/image`, file)
  )
}

export function useDeleteStepImage(questId: Ref<string>) {
  return useQuestMutation((stepId: string) => api.delete(`/quests/${questId.value}/steps/${stepId}/image`))
}
