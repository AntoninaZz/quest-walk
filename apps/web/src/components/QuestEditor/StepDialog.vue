<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { LIMITS, stepSchema, StepType, type StepDto } from '@quest/shared'
import { useSaveStep } from '@/api/quests'
import DecimalInput from '@/components/common/DecimalInput.vue'
import FieldError from '@/components/common/FieldError.vue'
import useErrorToast from '@/composables/useErrorToast'
import type { FieldState } from '@/types/components/FieldError'
import type { QuestProps, StepFormValues } from '@/types/components/QuestEditor'
import { formValuesToStepInput, stepToFormValues } from '@/utils/stepForm'

// Plain state instead of PrimeVue Forms (nested hints); validated by the shared schema on submit.
const props = defineProps<QuestProps>()
const { t } = useI18n()
const { showError, showSuccess } = useErrorToast()
const { mutate: saveStep, isPending } = useSaveStep(computed(() => props.quest.id))

// Otherwise phones show "Next" instead of Enter.
const ANSWER_INPUT_PROPS = { enterkeyhint: 'enter' }

const isVisible = ref(false)
const editingStep = ref<StepDto | null>(null)
const values = ref<StepFormValues>(stepToFormValues(null))
const errors = ref<Record<string, string>>({})

const header = computed(() =>
  editingStep.value ? t('step.editTitle', { position: editingStep.value.position + 1 }) : t('step.newTitle')
)
const typeOptions = computed(() => [
  { value: StepType.Walking, label: t('step.walking'), icon: 'pi pi-map-marker' },
  { value: StepType.Logic, label: t('step.logic'), icon: 'pi pi-lightbulb' }
])
const typeHint = computed(() => (values.value.type === StepType.Logic ? t('step.logicHint') : t('step.walkingHint')))
const canAddHint = computed(() => values.value.hints.length < LIMITS.hintsMax)

function errorState(path: string): FieldState | undefined {
  const message = errors.value[path]
  return message ? { invalid: true, error: { message } } : undefined
}

// PrimeVue checks `event.code`, often empty on Android; leftover text is also committed on blur.
function commitPendingAnswer(event: Event): void {
  const input = event.target as HTMLInputElement
  const answer = input.value.trim()
  if (!answer) return
  if (!values.value.answers.includes(answer)) values.value.answers.push(answer)
  input.value = ''
}

function addHint(): void {
  const previous = values.value.hints.at(-1)?.unlockAfterMin ?? 0
  values.value.hints.push({ text: '', unlockAfterMin: previous + 5 })
}

function removeHint(index: number): void {
  values.value.hints.splice(index, 1)
}

function onSaved(): void {
  isVisible.value = false
  showSuccess(t('common.saved'))
}

function submit(): void {
  if (isPending.value) return
  const result = stepSchema.safeParse(formValuesToStepInput(values.value))
  if (!result.success) {
    errors.value = Object.fromEntries(
      [...result.error.issues].reverse().map(issue => [issue.path.join('.'), issue.message])
    )
    return
  }
  errors.value = {}
  saveStep({ stepId: editingStep.value?.id ?? null, input: result.data }, { onSuccess: onSaved, onError: showError })
}

function open(step: StepDto | null): void {
  editingStep.value = step
  values.value = stepToFormValues(step)
  errors.value = {}
  isVisible.value = true
}

defineExpose({ open })
</script>

<template>
  <!-- Rendered in place (not in <body>) so it inherits the quest accent. -->
  <Dialog v-model:visible="isVisible" :header modal append-to="self" class="w-[min(40rem,calc(100vw-1rem))]">
    <form class="flex flex-col gap-5" novalidate @submit.prevent="submit">
      <div class="flex flex-col gap-2">
        <SelectButton
          v-model="values.type"
          :options="typeOptions"
          option-label="label"
          option-value="value"
          :allow-empty="false"
          :aria-label="$t('step.type')"
        >
          <template #option="{ option }">
            <i :class="option.icon" />
            <span>{{ option.label }}</span>
          </template>
        </SelectButton>
        <small class="text-surface-500">{{ typeHint }}</small>
      </div>

      <div class="flex flex-col gap-1">
        <label for="question">{{ $t('step.question') }}</label>
        <Textarea
          id="question"
          v-model="values.question"
          :placeholder="$t('step.questionPlaceholder')"
          :invalid="!!errors.question"
          rows="4"
          auto-resize
          fluid
        />
        <FieldError :state="errorState('question')" />
      </div>

      <div class="flex flex-col gap-1">
        <label for="answers">{{ $t('step.answers') }}</label>
        <AutoComplete
          v-model="values.answers"
          input-id="answers"
          multiple
          :typeahead="false"
          :input-props="ANSWER_INPUT_PROPS"
          :invalid="!!errors.answers"
          fluid
          @keydown.enter.prevent="commitPendingAnswer"
          @blur="commitPendingAnswer"
        />
        <small class="text-surface-500">{{ $t('step.answersHint') }}</small>
        <FieldError :state="errorState('answers')" />
        <label class="mt-2 flex cursor-pointer items-start gap-3">
          <ToggleSwitch v-model="values.fuzzy" class="mt-0.5 shrink-0" />
          <span>
            <span class="block">{{ $t('step.fuzzy') }}</span>
            <small class="text-surface-500">{{ $t('step.fuzzyHint') }}</small>
          </span>
        </label>
      </div>

      <div class="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div class="flex flex-col gap-1">
          <label for="time-limit">{{ $t('step.timeLimit') }}</label>
          <DecimalInput
            id="time-limit"
            v-model="values.timeLimitMin"
            :placeholder="$t('common.unlimited')"
            :invalid="!!errors.timeLimitSec"
          />
        </div>
        <div class="flex flex-col gap-1">
          <label for="max-attempts">{{ $t('step.maxAttempts') }}</label>
          <InputNumber
            v-model="values.maxAttempts"
            input-id="max-attempts"
            :min="1"
            :max="LIMITS.attemptsMax"
            :placeholder="$t('common.unlimited')"
            fluid
          />
        </div>
        <div class="flex flex-col gap-1">
          <label for="points">{{ $t('step.points') }}</label>
          <InputNumber v-model="values.points" input-id="points" :min="0" :max="LIMITS.pointsMax" fluid />
        </div>
        <div class="flex flex-col gap-1">
          <label for="penalty">{{ $t('step.wrongPenalty') }}</label>
          <InputNumber v-model="values.wrongPenalty" input-id="penalty" :min="0" :max="LIMITS.pointsMax" fluid />
        </div>
        <small class="col-span-full -mt-2 text-surface-500">{{ $t('step.limitHint') }}</small>
        <FieldError :state="errorState('timeLimitSec')" class="col-span-full" />
      </div>

      <fieldset class="flex flex-col gap-3">
        <legend class="mb-1 font-medium">{{ $t('step.hints') }}</legend>
        <small class="-mt-2 text-surface-500">{{ $t('step.hintsHint') }}</small>
        <div v-for="(hint, index) in values.hints" :key="index" class="flex items-start gap-2">
          <div class="flex flex-1 flex-col gap-1">
            <Textarea
              v-model="hint.text"
              :aria-label="$t('step.hintText', { index: index + 1 })"
              :placeholder="$t('step.hintText', { index: index + 1 })"
              :invalid="!!errors[`hints.${index}.text`]"
              rows="1"
              auto-resize
              fluid
            />
            <FieldError :state="errorState(`hints.${index}.text`)" />
          </div>
          <div class="flex w-28 shrink-0 flex-col gap-1">
            <InputGroup>
              <DecimalInput
                v-model="hint.unlockAfterMin"
                v-tooltip.top="$t('step.hintAfter')"
                :aria-label="$t('step.hintAfter')"
                :invalid="!!errors[`hints.${index}.unlockAfterSec`]"
              />
              <InputGroupAddon>{{ $t('common.minutes') }}</InputGroupAddon>
            </InputGroup>
            <FieldError :state="errorState(`hints.${index}.unlockAfterSec`)" />
          </div>
          <Button
            :aria-label="$t('common.remove')"
            icon="pi pi-times"
            severity="secondary"
            variant="text"
            @click="removeHint(index)"
          />
        </div>
        <FieldError :state="errorState('hints')" />
        <Button
          v-if="canAddHint"
          :label="$t('step.addHint')"
          icon="pi pi-plus"
          severity="secondary"
          variant="outlined"
          size="small"
          class="self-start"
          @click="addHint"
        />
      </fieldset>

      <div class="flex justify-end gap-2">
        <Button :label="$t('common.cancel')" severity="secondary" variant="text" @click="isVisible = false" />
        <Button type="submit" :label="$t('common.save')" :loading="isPending" :disabled="isPending" />
      </div>
    </form>
  </Dialog>
</template>
