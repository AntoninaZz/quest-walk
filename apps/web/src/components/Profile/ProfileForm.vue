<script setup lang="ts">
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { zodResolver } from '@primevue/forms/resolvers/zod'
import type { FormSubmitEvent } from '@primevue/forms'
import { LIMITS, updateProfileSchema, type UpdateProfileInput } from '@quest/shared'
import FieldError from '@/components/common/FieldError.vue'
import useErrorToast from '@/composables/useErrorToast'
import useAuthStore from '@/stores/auth'
import type { ProfileFormProps } from '@/types/components/Profile'

const props = defineProps<ProfileFormProps>()
const auth = useAuthStore()
const { t } = useI18n()
const { showError, showSuccess } = useErrorToast()

const isSaving = ref(false)
const resolver = zodResolver(updateProfileSchema)
const initialValues: UpdateProfileInput = { name: props.user.name }

async function onSubmit({ valid, values }: FormSubmitEvent): Promise<void> {
  if (!valid || isSaving.value) return
  isSaving.value = true
  try {
    await auth.updateProfile(values as UpdateProfileInput)
    showSuccess(t('common.saved'))
  } catch (error) {
    showError(error)
  } finally {
    isSaving.value = false
  }
}
</script>

<template>
  <Form v-slot="$form" :resolver :initial-values="initialValues" class="flex flex-col gap-4" @submit="onSubmit">
    <div class="flex flex-col gap-1">
      <label for="profile-email">{{ $t('profile.email') }}</label>
      <InputText id="profile-email" :model-value="user.email" disabled fluid />
    </div>
    <div class="flex flex-col gap-1">
      <label for="profile-name">{{ $t('profile.name') }}</label>
      <InputText id="profile-name" name="name" :maxlength="LIMITS.nameMax" autocomplete="name" fluid />
      <small class="text-surface-500">{{ $t('profile.nameHint') }}</small>
      <FieldError :state="$form.name" />
    </div>
    <Button type="submit" :label="$t('common.save')" :loading="isSaving" :disabled="isSaving" class="self-end" />
  </Form>
</template>
