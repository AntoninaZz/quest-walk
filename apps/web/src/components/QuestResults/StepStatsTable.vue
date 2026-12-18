<script setup lang="ts">
import { computed } from 'vue'
import type { StepStatsDto } from '@quest/shared'
import type { StatsProps } from '@/types/components/QuestResults'
import formatDuration from '@/utils/formatDuration'

const props = defineProps<StatsProps>()

// Hardest = most mistakes per player who reached it, plus every skip.
function difficulty(step: StepStatsDto): number {
  return step.avgWrong + (step.reached ? (step.timedOut + step.attemptsExhausted) / step.reached : 0)
}

const hardestStepId = computed(() => {
  const ranked = props.stats.steps.filter(step => step.reached > 0).toSorted((a, b) => difficulty(b) - difficulty(a))
  const [hardest] = ranked
  return hardest && difficulty(hardest) > 0 ? hardest.stepId : null
})
</script>

<template>
  <DataTable :value="stats.steps" size="small" scrollable>
    <template #empty>{{ $t('common.noData') }}</template>
    <Column :header="$t('results.step')" class="min-w-48">
      <template #body="{ data }">
        <div class="flex items-start gap-2">
          <span class="font-semibold tabular-nums">{{ data.position + 1 }}.</span>
          <span class="line-clamp-2">{{ data.question }}</span>
          <Tag v-if="data.stepId === hardestStepId" :value="$t('results.hardest')" severity="warn" class="shrink-0" />
        </div>
      </template>
    </Column>
    <Column field="reached" :header="$t('results.reached')" class="tabular-nums" />
    <Column field="solved" :header="$t('results.solved')" class="tabular-nums" />
    <Column :header="$t('results.skipped')" class="tabular-nums">
      <template #body="{ data }">{{ data.timedOut + data.attemptsExhausted }}</template>
    </Column>
    <Column field="avgWrong" :header="$t('results.avgWrong')" class="tabular-nums" />
    <Column field="avgHints" :header="$t('results.avgHints')" class="tabular-nums" />
    <Column :header="$t('results.avgTime')" class="tabular-nums">
      <template #body="{ data }">{{ formatDuration(data.avgDurationSec) }}</template>
    </Column>
  </DataTable>
</template>
