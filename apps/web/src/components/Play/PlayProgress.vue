<script setup lang="ts">
import { computed } from 'vue'
import type { PlayProgressProps } from '@/types/components/Play'
import formatDuration from '@/utils/formatDuration'

const URGENT_SEC = 30

const props = defineProps<PlayProgressProps>()

const current = computed(() => (props.state.step?.position ?? props.state.stepCount - 1) + 1)
const percent = computed(() => Math.round(((current.value - 1) / props.state.stepCount) * 100))
const timeLeft = computed(() => (props.timeLeftSec === null ? '' : formatDuration(props.timeLeftSec)))
const timerClass = computed(() =>
  props.timeLeftSec !== null && props.timeLeftSec <= URGENT_SEC
    ? 'text-red-500 animate-pulse'
    : 'text-surface-600 dark:text-surface-300'
)
</script>

<template>
  <div class="flex flex-col gap-2">
    <div class="flex items-center justify-between gap-3 text-sm">
      <span class="font-medium">{{ $t('play.progress', { current, total: state.stepCount }) }}</span>
      <span v-if="timeLeft" :class="timerClass" class="inline-flex items-center gap-1 font-semibold tabular-nums">
        <i class="pi pi-clock" />
        <span class="sr-only">{{ $t('play.timeLeft') }}</span>
        {{ timeLeft }}
      </span>
      <span class="inline-flex items-center gap-1 tabular-nums">
        <i class="pi pi-star-fill text-yellow-500" />
        {{ state.score }}
      </span>
    </div>
    <ProgressBar :value="percent" :show-value="false" class="h-1.5" />
  </div>
</template>
