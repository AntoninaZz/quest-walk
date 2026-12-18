<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { RouteName } from '@/constants'
import type { ResultCardProps } from '@/types/components/Play'
import formatDuration from '@/utils/formatDuration'

const props = defineProps<ResultCardProps>()
const { t } = useI18n()

const metrics = computed(() => [
  { icon: 'pi pi-star-fill text-yellow-500', label: t('result.score'), value: String(props.result.score) },
  { icon: 'pi pi-clock', label: t('result.time'), value: formatDuration(props.result.durationSec) },
  { icon: 'pi pi-times-circle', label: t('result.mistakes'), value: String(props.result.wrongAttempts) }
])
const average = computed(() => {
  const { average: stats } = props.result
  if (!stats) return null
  return {
    title: t('result.average', stats.playerCount),
    text: `${stats.avgScore} · ${formatDuration(stats.avgDurationSec)}`
  }
})
const playAgainRoute = computed(() => ({ name: RouteName.PlayIntro, params: { slug: props.result.slug } }))
</script>

<template>
  <Card class="mx-auto max-w-xl text-center">
    <template #content>
      <div class="text-5xl">🎉</div>
      <h1 class="mt-3 text-2xl font-bold">{{ $t('result.title') }}</h1>
      <p class="mt-1 text-surface-500">{{ result.questTitle }}</p>
      <p v-if="result.outroText" class="mt-4 text-lg whitespace-pre-line">{{ result.outroText }}</p>

      <Message v-if="result.topRank" severity="success" icon="pi pi-trophy" class="mt-5 justify-center">
        {{ $t('result.topRank', { rank: result.topRank }) }}
      </Message>

      <dl class="mt-6 grid grid-cols-3 gap-3">
        <div v-for="metric in metrics" :key="metric.label" class="rounded-xl bg-surface-100 p-3 dark:bg-surface-800">
          <dt class="flex items-center justify-center gap-1 text-xs text-surface-500">
            <i :class="metric.icon" />
            {{ metric.label }}
          </dt>
          <dd class="mt-1 text-xl font-semibold tabular-nums">{{ metric.value }}</dd>
        </div>
      </dl>

      <p v-if="average" class="mt-4 text-sm text-surface-500">
        {{ average.title }}:
        <span class="font-medium tabular-nums">{{ average.text }}</span>
      </p>
      <p v-if="!result.isRanked" class="mt-2 text-xs text-surface-500">{{ $t('result.unranked') }}</p>

      <Button as="router-link" :to="playAgainRoute" :label="$t('result.playAgain')" icon="pi pi-replay" class="mt-6" />
    </template>
  </Card>
</template>
