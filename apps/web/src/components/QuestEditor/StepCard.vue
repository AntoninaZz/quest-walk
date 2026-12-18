<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { StepType } from '@quest/shared'
import { SECONDS_PER_MINUTE } from '@/constants'
import type { StepCardEmits, StepCardProps } from '@/types/components/QuestEditor'
import StepImage from './StepImage.vue'

const props = defineProps<StepCardProps>()
const emit = defineEmits<StepCardEmits>()
const { t } = useI18n()

const isLogic = computed(() => props.step.type === StepType.Logic)
const typeLabel = computed(() => (isLogic.value ? t('step.logic') : t('step.walking')))
const typeIcon = computed(() => (isLogic.value ? 'pi pi-lightbulb' : 'pi pi-map-marker'))
const summary = computed(() => {
  const items = [`${props.step.points} ${t('common.points')}`]
  if (props.step.timeLimitSec !== null) {
    items.push(t('step.summaryTime', { minutes: props.step.timeLimitSec / SECONDS_PER_MINUTE }))
  }
  if (props.step.maxAttempts !== null) items.push(t('step.summaryAttempts', { count: props.step.maxAttempts }))
  if (props.step.hints.length) items.push(t('step.summaryHints', { count: props.step.hints.length }))
  return items.join(' · ')
})
</script>

<template>
  <Card>
    <template #content>
      <div class="flex gap-3">
        <div
          class="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary-100 font-semibold text-primary-700 dark:bg-primary-900 dark:text-primary-200"
        >
          {{ step.position + 1 }}
        </div>
        <div class="min-w-0 flex-1">
          <div class="mb-1 flex flex-wrap items-center gap-2 text-sm">
            <Tag :icon="typeIcon" :value="typeLabel" severity="secondary" />
            <span class="text-surface-500">{{ summary }}</span>
          </div>
          <p class="line-clamp-3 whitespace-pre-line">{{ step.question }}</p>
          <div class="mt-2 flex flex-wrap gap-1">
            <Chip v-for="answer in step.answers" :key="answer" :label="answer" class="text-sm" />
          </div>
          <StepImage :quest-id="questId" :step class="mt-3" />
        </div>
        <div class="flex shrink-0 flex-col gap-1">
          <Button
            v-tooltip.left="$t('common.edit')"
            :aria-label="$t('common.edit')"
            icon="pi pi-pencil"
            variant="text"
            size="small"
            @click="emit('edit', step)"
          />
          <Button
            v-tooltip.left="$t('editor.moveUp')"
            :aria-label="$t('editor.moveUp')"
            icon="pi pi-arrow-up"
            variant="text"
            severity="secondary"
            size="small"
            :disabled="isFirst"
            @click="emit('move', step, -1)"
          />
          <Button
            v-tooltip.left="$t('editor.moveDown')"
            :aria-label="$t('editor.moveDown')"
            icon="pi pi-arrow-down"
            variant="text"
            severity="secondary"
            size="small"
            :disabled="isLast"
            @click="emit('move', step, 1)"
          />
          <Button
            v-tooltip.left="$t('common.delete')"
            :aria-label="$t('common.delete')"
            icon="pi pi-trash"
            variant="text"
            severity="danger"
            size="small"
            @click="emit('delete', step)"
          />
        </div>
      </div>
    </template>
  </Card>
</template>
