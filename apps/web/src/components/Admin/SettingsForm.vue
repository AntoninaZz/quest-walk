<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { zodResolver } from '@primevue/forms/resolvers/zod'
import type { FormSubmitEvent } from '@primevue/forms'
import { settingsSchema, type SettingsInput } from '@quest/shared'
import { useUpdateSettings } from '@/api/admin'
import FieldError from '@/components/common/FieldError.vue'
import useErrorToast from '@/composables/useErrorToast'
import type { SettingsFormProps } from '@/types/components/Admin'

const props = defineProps<SettingsFormProps>()
const { t } = useI18n()
const { showError, showSuccess } = useErrorToast()
const { mutate: updateSettings, isPending } = useUpdateSettings()

const resolver = zodResolver(settingsSchema)
const initialValues: SettingsInput = { ...props.settings }
const fields = computed(
  () =>
    [
      { name: 'abandonedPlayRetentionDays', label: t('admin.abandonedRetention') },
      { name: 'completedPlayRetentionDays', label: t('admin.completedRetention') },
      { name: 'maxQuestsPerUser', label: t('admin.maxQuests') }
    ] as const
)

function onSubmit({ valid, values }: FormSubmitEvent): void {
  if (!valid || isPending.value) return
  updateSettings(values as SettingsInput, { onSuccess: () => showSuccess(t('common.saved')), onError: showError })
}
</script>

<template>
  <Form v-slot="$form" :resolver :initial-values="initialValues" class="flex flex-col gap-4" @submit="onSubmit">
    <div class="grid gap-4 sm:grid-cols-3">
      <div v-for="field in fields" :key="field.name" class="flex flex-col gap-1">
        <label :for="field.name">{{ field.label }}</label>
        <InputNumber :input-id="field.name" :name="field.name" :min="1" fluid />
        <FieldError :state="$form[field.name]" />
      </div>
    </div>
    <Button type="submit" :label="$t('common.save')" :loading="isPending" :disabled="isPending" class="self-end" />
  </Form>
</template>
