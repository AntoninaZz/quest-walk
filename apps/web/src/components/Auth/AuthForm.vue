<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute, useRouter, type RouteLocationRaw } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { zodResolver } from '@primevue/forms/resolvers/zod'
import type { FormSubmitEvent } from '@primevue/forms'
import { loginSchema, registerFormSchema } from '@quest/shared'
import FieldError from '@/components/common/FieldError.vue'
import PasswordChecklist from '@/components/common/PasswordChecklist.vue'
import { NEW_PASSWORD_INPUT_PROPS, RouteName } from '@/constants'
import useErrorToast from '@/composables/useErrorToast'
import useAuthStore from '@/stores/auth'
import type { AuthFormProps, AuthFormValues } from '@/types/components/AuthForm'
import fieldText from '@/utils/fieldText'
import passwordFieldError from '@/utils/passwordFieldError'

const props = defineProps<AuthFormProps>()

const auth = useAuthStore()
const route = useRoute()
const router = useRouter()
const { t } = useI18n()
const { errorMessage } = useErrorToast()

const isSubmitting = ref(false)
const submitError = ref('')
const initialValues: AuthFormValues = { name: '', email: '', password: '', confirmPassword: '' }

const resolver = computed(() => zodResolver(props.isSignUp ? registerFormSchema : loginSchema))
const submitLabel = computed(() => (props.isSignUp ? t('auth.signUp') : t('auth.signIn')))
const passwordInputProps = computed(() => ({ autocomplete: props.isSignUp ? 'new-password' : 'current-password' }))

// Only same-origin paths, so `?redirect=` can't send the user to another site.
function redirectTarget(): RouteLocationRaw {
  const redirect = route.query.redirect
  if (typeof redirect === 'string' && redirect.startsWith('/') && !redirect.startsWith('//')) return redirect
  return { name: RouteName.Dashboard }
}

async function onSubmit({ valid, values }: FormSubmitEvent): Promise<void> {
  if (!valid || isSubmitting.value) return
  const { name = '', email, password } = values as AuthFormValues
  isSubmitting.value = true
  submitError.value = ''
  try {
    if (props.isSignUp) await auth.register({ name, email, password })
    else await auth.login({ email, password })
    await router.push(redirectTarget())
  } catch (error) {
    submitError.value = errorMessage(error)
  } finally {
    isSubmitting.value = false
  }
}
</script>

<template>
  <Form v-slot="$form" :resolver :initial-values="initialValues" class="flex flex-col gap-4" @submit="onSubmit">
    <div v-if="isSignUp" class="flex flex-col gap-1">
      <label for="name">{{ $t('auth.name') }}</label>
      <InputText id="name" name="name" autocomplete="name" fluid />
      <FieldError :state="$form.name" />
    </div>
    <div class="flex flex-col gap-1">
      <label for="email">{{ $t('auth.email') }}</label>
      <InputText id="email" name="email" type="email" autocomplete="email" fluid />
      <FieldError :state="$form.email" />
    </div>
    <div class="flex flex-col gap-1">
      <label for="password">{{ $t('auth.password') }}</label>
      <Password
        input-id="password"
        name="password"
        :feedback="false"
        :input-props="passwordInputProps"
        toggle-mask
        fluid
      />
      <template v-if="isSignUp">
        <PasswordChecklist :password="fieldText($form.password)" class="mt-1" />
        <FieldError :state="passwordFieldError($form.password)" />
      </template>
      <FieldError v-else :state="$form.password" />
    </div>
    <div v-if="isSignUp" class="flex flex-col gap-1">
      <label for="confirm-password">{{ $t('auth.confirmPassword') }}</label>
      <Password
        input-id="confirm-password"
        name="confirmPassword"
        :feedback="false"
        :input-props="NEW_PASSWORD_INPUT_PROPS"
        toggle-mask
        fluid
      />
      <FieldError :state="$form.confirmPassword" />
    </div>
    <Message v-if="submitError" severity="error">{{ submitError }}</Message>
    <Button type="submit" :label="submitLabel" :loading="isSubmitting" :disabled="isSubmitting" fluid />
  </Form>
</template>
