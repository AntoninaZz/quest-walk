import type { Ref } from 'vue'
import { useMutation, useQuery, useQueryClient } from '@tanstack/vue-query'
import type {
  AnswerInput,
  AnswerResultDto,
  CreatedDto,
  PlayResultDto,
  PlayStateDto,
  PublicQuestDto,
  StartPlayInput,
  TakeHintInput
} from '@quest/shared'
import { api } from './index'

const PLAY_KEY = 'play'

export function usePublicQuest(slug: Ref<string>) {
  return useQuery({
    queryKey: [PLAY_KEY, 'quest', slug],
    queryFn: () => api.get<PublicQuestDto>(`/play/quests/${slug.value}`),
    retry: false
  })
}

export function useStartPlay(slug: Ref<string>) {
  return useMutation({
    mutationFn: (input: StartPlayInput) => api.post<CreatedDto>(`/play/quests/${slug.value}/plays`, input)
  })
}

export function usePlayState(playId: Ref<string>) {
  return useQuery({
    queryKey: [PLAY_KEY, playId],
    queryFn: () => api.get<PlayStateDto>(`/play/plays/${playId.value}`),
    staleTime: 0,
    retry: false
  })
}

export function useSubmitAnswer(slug: Ref<string>, playId: Ref<string>) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: AnswerInput) =>
      api.post<AnswerResultDto>(`/play/quests/${slug.value}/plays/${playId.value}/answers`, input),
    onSuccess: result => queryClient.setQueryData([PLAY_KEY, playId], result.state),
    onError: () => queryClient.invalidateQueries({ queryKey: [PLAY_KEY, playId] })
  })
}

export function useTakeHint(playId: Ref<string>) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: TakeHintInput) => api.post<PlayStateDto>(`/play/plays/${playId.value}/hints`, input),
    onSuccess: state => queryClient.setQueryData([PLAY_KEY, playId], state),
    onError: () => queryClient.invalidateQueries({ queryKey: [PLAY_KEY, playId] })
  })
}

export function usePlayResult(playId: Ref<string>) {
  return useQuery({
    queryKey: [PLAY_KEY, playId, 'result'],
    queryFn: () => api.get<PlayResultDto>(`/play/plays/${playId.value}/result`),
    retry: false
  })
}
