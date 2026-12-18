<script setup lang="ts">
import { DateTime } from 'luxon'
import type { LeaderboardEntryDto } from '@quest/shared'
import { TOP_PLACES } from '@/constants'
import type { LeaderboardProps } from '@/types/components/QuestResults'
import formatDuration from '@/utils/formatDuration'

defineProps<LeaderboardProps>()

const MEDAL_CLASSES = ['text-yellow-500', 'text-slate-400', 'text-amber-700']

function medalClass(rank: number): string {
  return `pi pi-trophy ${MEDAL_CLASSES[rank - 1] ?? ''}`
}

function rowClass(entry: LeaderboardEntryDto): string {
  return entry.rank <= TOP_PLACES ? 'font-semibold' : ''
}

function formatFinishedAt(iso: string): string {
  return DateTime.fromISO(iso).toLocaleString(DateTime.DATETIME_SHORT)
}
</script>

<template>
  <DataTable :value="entries" :row-class="rowClass" size="small" scrollable>
    <template #empty>{{ $t('results.noPlayers') }}</template>
    <Column :header="$t('results.rank')" class="w-12">
      <template #body="{ data }">
        <i v-if="data.rank <= TOP_PLACES" :class="medalClass(data.rank)" :aria-label="String(data.rank)" />
        <span v-else class="tabular-nums">{{ data.rank }}</span>
      </template>
    </Column>
    <Column :header="$t('results.player')">
      <template #body="{ data }">{{ data.nickname || $t('play.anonymous') }}</template>
    </Column>
    <Column field="score" :header="$t('results.score')" class="tabular-nums" />
    <Column :header="$t('results.time')" class="tabular-nums">
      <template #body="{ data }">{{ formatDuration(data.durationSec) }}</template>
    </Column>
    <Column field="wrongAttempts" :header="$t('results.mistakes')" class="tabular-nums" />
    <Column :header="$t('results.finishedAt')" class="whitespace-nowrap max-sm:hidden">
      <template #body="{ data }">{{ formatFinishedAt(data.finishedAt) }}</template>
    </Column>
  </DataTable>
</template>
