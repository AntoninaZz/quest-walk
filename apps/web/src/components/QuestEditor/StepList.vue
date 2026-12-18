<script setup lang="ts">
import { computed, useTemplateRef } from 'vue'
import { useConfirm } from 'primevue/useconfirm'
import { useI18n } from 'vue-i18n'
import { LIMITS, type StepDto } from '@quest/shared'
import { useDeleteStep, useReorderSteps } from '@/api/quests'
import useErrorToast from '@/composables/useErrorToast'
import type { QuestProps } from '@/types/components/QuestEditor'
import StepCard from './StepCard.vue'
import StepDialog from './StepDialog.vue'

const props = defineProps<QuestProps>()
const stepDialog = useTemplateRef('stepDialog')
const confirm = useConfirm()
const { t } = useI18n()
const { showError } = useErrorToast()
const questId = computed(() => props.quest.id)
const { mutate: deleteStep } = useDeleteStep(questId)
const { mutate: reorderSteps, isPending: isReordering } = useReorderSteps(questId)

const canAddStep = computed(() => props.quest.steps.length < LIMITS.stepsMax)

function moveStep(step: StepDto, offset: number): void {
  if (isReordering.value) return
  const ids = props.quest.steps.map(item => item.id)
  const target = step.position + offset
  ;[ids[step.position], ids[target]] = [ids[target]!, ids[step.position]!]
  reorderSteps(ids, { onError: showError })
}

function confirmDelete(step: StepDto): void {
  confirm.require({
    header: t('common.confirmTitle'),
    message: t('editor.deleteStepConfirm', { position: step.position + 1 }),
    acceptProps: { label: t('common.delete'), severity: 'danger' },
    rejectProps: { label: t('common.cancel'), severity: 'secondary', variant: 'text' },
    accept: () => deleteStep(step.id, { onError: showError })
  })
}
</script>

<template>
  <section>
    <div class="mb-3 flex items-center justify-between gap-2">
      <h2 class="text-lg font-semibold">{{ $t('editor.steps') }}</h2>
      <Button
        v-if="canAddStep"
        :label="$t('editor.addStep')"
        icon="pi pi-plus"
        size="small"
        @click="stepDialog?.open(null)"
      />
    </div>
    <p
      v-if="!quest.steps.length"
      class="rounded-xl border border-dashed border-surface-300 p-6 text-center text-surface-500 dark:border-surface-700"
    >
      {{ $t('editor.noSteps') }}
    </p>
    <div v-else class="flex flex-col gap-3">
      <StepCard
        v-for="(step, index) in quest.steps"
        :key="step.id"
        :quest-id="quest.id"
        :step
        :is-first="index === 0"
        :is-last="index === quest.steps.length - 1"
        @edit="stepDialog?.open($event)"
        @move="moveStep"
        @delete="confirmDelete"
      />
    </div>
    <StepDialog ref="stepDialog" :quest />
  </section>
</template>
