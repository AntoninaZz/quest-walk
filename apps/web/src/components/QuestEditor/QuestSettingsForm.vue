<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { zodResolver } from '@primevue/forms/resolvers/zod'
import type { FormSubmitEvent } from '@primevue/forms'
import { LIMITS, QuestColor, updateQuestSchema, type UpdateQuestInput } from '@quest/shared'
import { useUpdateQuest } from '@/api/quests'
import FieldError from '@/components/common/FieldError.vue'
import useErrorToast from '@/composables/useErrorToast'
import type { QuestProps, QuestSettingsFormEmits } from '@/types/components/QuestEditor'
import questColorSwatch from '@/utils/questColorSwatch'

const props = defineProps<QuestProps>()
const emit = defineEmits<QuestSettingsFormEmits>()
const { t } = useI18n()
const { showError, showSuccess } = useErrorToast()
const { mutate: updateQuest, isPending } = useUpdateQuest(computed(() => props.quest.id))

const resolver = zodResolver(updateQuestSchema)
// A snapshot: refetches after saving must not reset fields the author is still editing.
const initialValues: UpdateQuestInput = {
  title: props.quest.title,
  description: props.quest.description,
  introText: props.quest.introText,
  outroText: props.quest.outroText,
  isPublished: props.quest.isPublished,
  showStats: props.quest.showStats,
  showTop3: props.quest.showTop3,
  color: props.quest.color
}
const toggles = computed(() => [
  { name: 'isPublished', label: t('editor.published'), hint: t('editor.publishedHint') },
  { name: 'showStats', label: t('editor.showStats'), hint: t('editor.showStatsHint') },
  { name: 'showTop3', label: t('editor.showTop3'), hint: t('editor.showTop3Hint') }
])

const colorOptions = computed(() =>
  Object.values(QuestColor).map(color => ({
    value: color,
    label: t(`colors.${color}`),
    swatch: questColorSwatch(color)
  }))
)

// Live preview inside the quest page only; nothing is stored until the form is saved.
function previewColor(color: QuestColor): void {
  emit('previewColor', color)
}

function onSubmit({ valid, values }: FormSubmitEvent): void {
  if (!valid || isPending.value) return
  updateQuest(values as UpdateQuestInput, { onSuccess: () => showSuccess(t('common.saved')), onError: showError })
}
</script>

<template>
  <Form v-slot="$form" :resolver :initial-values="initialValues" class="flex flex-col gap-4" @submit="onSubmit">
    <div class="flex flex-col gap-1">
      <label for="title">{{ $t('editor.title') }}</label>
      <InputText id="title" name="title" :maxlength="LIMITS.titleMax" fluid />
      <FieldError :state="$form.title" />
    </div>
    <div class="flex flex-col gap-1">
      <label for="description">{{ $t('editor.description') }}</label>
      <Textarea id="description" name="description" rows="2" auto-resize fluid />
      <FieldError :state="$form.description" />
    </div>
    <div class="grid gap-4 md:grid-cols-2">
      <div class="flex flex-col gap-1">
        <label for="intro">{{ $t('editor.intro') }}</label>
        <Textarea id="intro" name="introText" rows="3" auto-resize fluid />
        <small class="text-surface-500">{{ $t('editor.introHint') }}</small>
        <FieldError :state="$form.introText" />
      </div>
      <div class="flex flex-col gap-1">
        <label for="outro">{{ $t('editor.outro') }}</label>
        <Textarea id="outro" name="outroText" rows="3" auto-resize fluid />
        <small class="text-surface-500">{{ $t('editor.outroHint') }}</small>
        <FieldError :state="$form.outroText" />
      </div>
    </div>
    <div class="grid gap-3 md:grid-cols-3">
      <label v-for="toggle in toggles" :key="toggle.name" class="flex cursor-pointer items-start gap-3">
        <ToggleSwitch :name="toggle.name" :input-id="toggle.name" class="mt-0.5 shrink-0" />
        <span>
          <span class="block font-medium">{{ toggle.label }}</span>
          <small class="text-surface-500">{{ toggle.hint }}</small>
        </span>
      </label>
    </div>
    <div class="flex flex-col gap-1">
      <span id="color-label">{{ $t('editor.color') }}</span>
      <SelectButton
        name="color"
        :options="colorOptions"
        option-value="value"
        option-label="label"
        :allow-empty="false"
        aria-labelledby="color-label"
        class="flex-wrap"
        @value-change="previewColor"
      >
        <template #option="{ option }">
          <span v-tooltip.top="option.label" :class="option.swatch" class="block size-5 rounded-full" />
          <span class="sr-only">{{ option.label }}</span>
        </template>
      </SelectButton>
      <small class="text-surface-500">{{ $t('editor.colorHint') }}</small>
    </div>
    <div class="flex justify-end">
      <Button type="submit" :label="$t('common.save')" icon="pi pi-check" :loading="isPending" :disabled="isPending" />
    </div>
  </Form>
</template>
