<script setup lang="ts">
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { zodResolver } from '@primevue/forms/resolvers/zod'
import type { FormSubmitEvent } from '@primevue/forms'
import { changePasswordFormSchema, isPasswordSimilarToEmail, type ChangePasswordFormInput } from '@quest/shared'
import { changePassword } from '@/api/auth'
import FieldError from '@/components/common/FieldError.vue'
import PasswordChecklist from '@/components/common/PasswordChecklist.vue'
import { CURRENT_PASSWORD_INPUT_PROPS, NEW_PASSWORD_INPUT_PROPS } from '@/constants'
import useErrorToast from '@/composables/useErrorToast'
import type { ProfileFormProps } from '@/types/components/Profile'
import fieldText from '@/utils/fieldText'
import passwordFieldError from '@/utils/passwordFieldError'

const props = defineProps<ProfileFormProps>()
const { t } = useI18n()
const { errorMessage, showSuccess } = useErrorToast()

const isSaving = ref(false)
const submitError = ref('')
// Remounting the form is the simplest way to clear all three fields after a successful change.
const formKey = ref(0)
const initialValues: ChangePasswordFormInput = { currentPassword: '', newPassword: '', confirmPassword: '' }

// Sign-up checks the email inside the shared schema; here it comes from the signed-in user.
const resolver = computed(() =>
  zodResolver(
    changePasswordFormSchema.refine(input => !isPasswordSimilarToEmail(input.newPassword, props.user.email), {
      path: ['newPassword'],
      message: 'validation.passwordEmail'
    })
  )
)

async function onSubmit({ valid, values }: FormSubmitEvent): Promise<void> {
  if (!valid || isSaving.value) return
  const { currentPassword, newPassword } = values as ChangePasswordFormInput
  isSaving.value = true
  submitError.value = ''
  try {
    await changePassword({ currentPassword, newPassword })
    formKey.value += 1
    showSuccess(t('profile.passwordChanged'))
  } catch (error) {
    submitError.value = errorMessage(error)
  } finally {
    isSaving.value = false
  }
}
</script>

<template>
  <Form
    :key="formKey"
    v-slot="$form"
    :resolver
    :initial-values="initialValues"
    class="flex flex-col gap-4"
    @submit="onSubmit"
  >
    <div class="flex flex-col gap-1">
      <label for="current-password">{{ $t('profile.currentPassword') }}</label>
      <Password
        input-id="current-password"
        name="currentPassword"
        :feedback="false"
        :input-props="CURRENT_PASSWORD_INPUT_PROPS"
        toggle-mask
        fluid
      />
      <FieldError :state="$form.currentPassword" />
    </div>
    <div class="flex flex-col gap-1">
      <label for="new-password">{{ $t('profile.newPassword') }}</label>
      <Password
        input-id="new-password"
        name="newPassword"
        :feedback="false"
        :input-props="NEW_PASSWORD_INPUT_PROPS"
        toggle-mask
        fluid
      />
      <PasswordChecklist :password="fieldText($form.newPassword)" class="mt-1" />
      <FieldError :state="passwordFieldError($form.newPassword)" />
    </div>
    <div class="flex flex-col gap-1">
      <label for="confirm-new-password">{{ $t('auth.confirmPassword') }}</label>
      <Password
        input-id="confirm-new-password"
        name="confirmPassword"
        :feedback="false"
        :input-props="NEW_PASSWORD_INPUT_PROPS"
        toggle-mask
        fluid
      />
      <FieldError :state="$form.confirmPassword" />
    </div>
    <Message v-if="submitError" severity="error">{{ submitError }}</Message>
    <Button
      type="submit"
      :label="$t('profile.passwordTitle')"
      :loading="isSaving"
      :disabled="isSaving"
      class="self-end"
    />
  </Form>
</template>
