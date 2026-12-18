<script setup lang="ts">
import { computed, onUnmounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useToast } from 'primevue/usetoast'
import { useI18n } from 'vue-i18n'
import { PlayStatus } from '@quest/shared'
import { usePlayState } from '@/api/play'
import AnswerForm from '@/components/Play/AnswerForm.vue'
import HintsPanel from '@/components/Play/HintsPanel.vue'
import PlayProgress from '@/components/Play/PlayProgress.vue'
import StepQuestion from '@/components/Play/StepQuestion.vue'
import QuestScope from '@/components/common/QuestScope.vue'
import { RouteName } from '@/constants'
import useStepClock from '@/composables/useStepClock'

// The server closes an expired step only after a short grace period, so poll a bit later than zero.
const EXPIRED_REFETCH_DELAY_MS = 2500
const TOAST_LIFE_MS = 2500

const route = useRoute()
const router = useRouter()
const toast = useToast()
const { t } = useI18n()
const playId = computed(() => String(route.params.playId))
const { data: state, isLoading, isError, refetch } = usePlayState(playId)
const { timeLeftSec, nextHintInSec } = useStepClock(state)
const accentColor = computed(() => state.value?.color)

const step = computed(() => state.value?.step ?? null)
const isExpired = computed(() => timeLeftSec.value === 0)

let refetchTimer: ReturnType<typeof setTimeout> | undefined

function scheduleRefetch(delayMs: number): void {
  clearTimeout(refetchTimer)
  refetchTimer = setTimeout(() => void refetch(), delayMs)
}

// Re-armed on every fresh state, so polling continues until the server actually moves on.
watch([isExpired, () => state.value?.serverNow], ([expired]) => {
  if (expired) scheduleRefetch(EXPIRED_REFETCH_DELAY_MS)
})

watch(isExpired, expired => {
  if (expired) toast.add({ severity: 'warn', summary: t('play.skippedTimeout'), life: TOAST_LIFE_MS })
})

watch(
  () => state.value?.status,
  status => {
    if (status === PlayStatus.Completed)
      void router.replace({ name: RouteName.PlayResult, params: { playId: playId.value } })
  },
  { immediate: true }
)

onUnmounted(() => clearTimeout(refetchTimer))
</script>

<template>
  <QuestScope :color="accentColor">
    <div class="mx-auto flex max-w-xl flex-col gap-5">
      <template v-if="isLoading">
        <Skeleton height="1.5rem" />
        <Skeleton height="12rem" />
      </template>
      <Message v-else-if="isError" severity="warn">{{ $t('notFound.text') }}</Message>
      <template v-else-if="state && step">
        <PlayProgress :state :time-left-sec="timeLeftSec" />
        <Card>
          <template #content>
            <StepQuestion :step />
          </template>
        </Card>
        <HintsPanel :play-id="playId" :step :next-hint-in-sec="nextHintInSec" />
        <AnswerForm :slug="state.slug" :play-id="playId" :step />
      </template>
    </div>
  </QuestScope>
</template>
