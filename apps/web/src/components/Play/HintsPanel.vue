<script setup lang="ts">
import { computed } from 'vue'
import { useToast } from 'primevue/usetoast'
import { useI18n } from 'vue-i18n'
import { ErrorCode } from '@quest/shared'
import { ApiError } from '@/api'
import { useTakeHint } from '@/api/play'
import useErrorToast from '@/composables/useErrorToast'
import type { HintsPanelProps } from '@/types/components/Play'
import formatDuration from '@/utils/formatDuration'

const INFO_LIFE_MS = 2500

const props = defineProps<HintsPanelProps>()
const toast = useToast()
const { t } = useI18n()
const { showError } = useErrorToast()
const { mutate: takeHint, isPending } = useTakeHint(computed(() => props.playId))

const nextHintNumber = computed(() => props.step.hints.length + 1)
const hasMoreHints = computed(() => props.step.hints.length < props.step.hintCount)
const isNextHintReady = computed(() => props.nextHintInSec === 0)
const buttonLabel = computed(() => {
  const waitSec = props.nextHintInSec
  if (!waitSec) return t('play.takeHint', { index: nextHintNumber.value })
  return t('play.hintAvailableIn', { index: nextHintNumber.value, time: formatDuration(waitSec) })
})

function onError(error: Error): void {
  if (error instanceof ApiError && error.code === ErrorCode.HintLocked) {
    toast.add({ severity: 'info', summary: t('errors.hint_locked'), life: INFO_LIFE_MS })
    return
  }
  showError(error)
}

function take(): void {
  if (isPending.value || !isNextHintReady.value) return
  takeHint({ position: props.step.position }, { onError })
}
</script>

<template>
  <div v-if="step.hintCount" class="flex flex-col gap-2">
    <Message v-for="(hint, index) in step.hints" :key="index" severity="info" icon="pi pi-lightbulb">
      <span class="font-semibold">{{ $t('play.hint', { index: index + 1 }) }}:</span>
      {{ hint }}
    </Message>
    <Button
      v-if="hasMoreHints"
      :label="buttonLabel"
      icon="pi pi-lightbulb"
      severity="secondary"
      variant="outlined"
      :loading="isPending"
      :disabled="isPending || !isNextHintReady"
      class="self-start tabular-nums"
      @click="take"
    />
  </div>
</template>
