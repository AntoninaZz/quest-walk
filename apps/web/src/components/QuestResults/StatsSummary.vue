<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import type { StatsProps } from '@/types/components/QuestResults'
import formatDuration from '@/utils/formatDuration'

const props = defineProps<StatsProps>()
const { t } = useI18n()

const completionRate = computed(() =>
  props.stats.started ? Math.round((props.stats.completed / props.stats.started) * 100) : 0
)
const tiles = computed(() => [
  { label: t('results.started'), value: String(props.stats.started) },
  { label: t('results.completed'), value: String(props.stats.completed) },
  { label: t('results.completionRate'), value: `${completionRate.value}%` },
  { label: t('results.avgScore'), value: String(props.stats.avgScore) },
  { label: t('results.avgTime'), value: formatDuration(props.stats.avgDurationSec) }
])
</script>

<template>
  <div class="grid grid-cols-2 gap-3 sm:grid-cols-5">
    <div
      v-for="tile in tiles"
      :key="tile.label"
      class="rounded-xl border border-surface-200 bg-surface-0 p-4 dark:border-surface-800 dark:bg-surface-900"
    >
      <div class="text-xs text-surface-500">{{ tile.label }}</div>
      <div class="mt-1 text-2xl font-semibold tabular-nums">{{ tile.value }}</div>
    </div>
  </div>
</template>
