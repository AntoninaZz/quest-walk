<script setup lang="ts">
import { computed, ref, useTemplateRef, watch } from 'vue'
import { useToast } from 'primevue/usetoast'
import { useI18n } from 'vue-i18n'
import { ErrorCode, LIMITS, StepOutcome, type AnswerResultDto } from '@quest/shared'
import { ApiError } from '@/api'
import { useSubmitAnswer } from '@/api/play'
import useErrorToast from '@/composables/useErrorToast'
import type { AnswerFormProps } from '@/types/components/Play'

const FEEDBACK_LIFE_MS = 2500

const props = defineProps<AnswerFormProps>()
const toast = useToast()
const { t } = useI18n()
const { showError } = useErrorToast()
const { mutate: submitAnswer, isPending } = useSubmitAnswer(
  computed(() => props.slug),
  computed(() => props.playId)
)

const answer = ref('')
const wrongMessage = ref('')
const input = useTemplateRef<{ $el: HTMLInputElement }>('input')

const isSubmitDisabled = computed(() => isPending.value || !answer.value.trim())

function attemptsLeftMessage(attemptsUsed: number): string {
  if (props.step.maxAttempts === null) return t('play.wrong')
  return `${t('play.wrong')} ${t('play.attemptsLeft', { count: props.step.maxAttempts - attemptsUsed })}`
}

function onResult(result: AnswerResultDto): void {
  switch (result.outcome) {
    case StepOutcome.Solved:
      toast.add({ severity: 'success', summary: t('play.correct', { points: result.points }), life: FEEDBACK_LIFE_MS })
      return
    case StepOutcome.Timeout:
      toast.add({ severity: 'warn', summary: t('play.skippedTimeout'), life: FEEDBACK_LIFE_MS })
      return
    case StepOutcome.AttemptsExhausted:
      toast.add({ severity: 'warn', summary: t('play.skippedAttempts'), life: FEEDBACK_LIFE_MS })
      return
    default:
      wrongMessage.value = attemptsLeftMessage(result.state.step?.attemptsUsed ?? 0)
  }
}

function onError(error: Error): void {
  if (error instanceof ApiError && error.code === ErrorCode.PlayStateChanged) {
    toast.add({ severity: 'info', summary: t('play.stateChanged'), life: FEEDBACK_LIFE_MS })
    return
  }
  showError(error)
}

function submit(): void {
  if (isSubmitDisabled.value) return
  submitAnswer({ position: props.step.position, answer: answer.value }, { onSuccess: onResult, onError })
}

watch(
  () => props.step.position,
  () => {
    answer.value = ''
    wrongMessage.value = ''
    input.value?.$el.focus()
  }
)
</script>

<template>
  <form class="flex flex-col gap-2" @submit.prevent="submit">
    <div class="flex gap-2">
      <InputText
        ref="input"
        v-model="answer"
        :placeholder="$t('play.answerPlaceholder')"
        :aria-label="$t('play.answerPlaceholder')"
        :maxlength="LIMITS.answerMax"
        :invalid="!!wrongMessage"
        autocomplete="off"
        autocapitalize="off"
        enterkeyhint="send"
        size="large"
        class="flex-1"
        @input="wrongMessage = ''"
      />
      <Button
        type="submit"
        :label="$t('play.submit')"
        icon="pi pi-send"
        size="large"
        :loading="isPending"
        :disabled="isSubmitDisabled"
        class="max-sm:[&>.p-button-label]:hidden"
      />
    </div>
    <Message v-if="wrongMessage" severity="error" size="small" variant="simple">{{ wrongMessage }}</Message>
  </form>
</template>
