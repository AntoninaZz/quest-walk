<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { StepType } from '@quest/shared'
import { SECONDS_PER_MINUTE } from '@/constants'
import type { PrintStepProps } from '@/types/components/Print'

const props = defineProps<PrintStepProps>()
const { t } = useI18n()

const typeLabel = computed(() => (props.step.type === StepType.Logic ? t('step.logic') : t('step.walking')))
const answers = computed(() => props.step.answers.join(' / '))
const hints = computed(() =>
  props.step.hints.map(hint => ({
    text: hint.text,
    after: t('print.hintAfter', { minutes: Math.round((hint.unlockAfterSec / SECONDS_PER_MINUTE) * 10) / 10 })
  }))
)
</script>

<template>
  <article class="break-inside-avoid border-t border-surface-300 py-5">
    <header class="mb-2 flex items-baseline gap-2">
      <span class="text-xl font-bold">{{ step.position + 1 }}.</span>
      <span class="text-xs tracking-wide text-surface-500 uppercase">{{ typeLabel }}</span>
    </header>
    <p class="whitespace-pre-line">{{ step.question }}</p>
    <img v-if="step.imageUrl" :src="step.imageUrl" alt="" class="mt-3 max-h-64 rounded-md" />
    <ol v-if="withAnswers && hints.length" class="mt-3 list-decimal pl-5 text-sm text-surface-600">
      <li v-for="hint in hints" :key="hint.text">
        {{ hint.text }}
        <span class="text-surface-400">({{ hint.after }})</span>
      </li>
    </ol>
    <p v-if="withAnswers" class="mt-3 text-sm">
      <strong>{{ $t('print.answers') }}:</strong>
      {{ answers }}
    </p>
    <div v-else class="mt-4 h-10 border-b border-dashed border-surface-400" />
  </article>
</template>
