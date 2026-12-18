<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { RouteName } from '@/constants'
import type { AuthFormProps } from '@/types/components/AuthForm'
import AuthForm from './AuthForm.vue'

const props = defineProps<AuthFormProps>()
const { t } = useI18n()

const title = computed(() => (props.isSignUp ? t('auth.signUpTitle') : t('auth.signInTitle')))
const switchPrompt = computed(() => (props.isSignUp ? t('auth.haveAccount') : t('auth.noAccount')))
const switchLabel = computed(() => (props.isSignUp ? t('nav.signIn') : t('nav.signUp')))
const switchRoute = computed(() => ({ name: props.isSignUp ? RouteName.SignIn : RouteName.SignUp }))
</script>

<template>
  <div class="mx-auto max-w-sm pt-6">
    <Card>
      <template #title>{{ title }}</template>
      <template #content>
        <AuthForm :is-sign-up="isSignUp" />
        <p class="mt-6 text-center text-sm">
          {{ switchPrompt }}
          <RouterLink :to="switchRoute" class="font-medium text-primary hover:underline">{{ switchLabel }}</RouterLink>
        </p>
        <p v-if="!isSignUp" class="mt-2 text-center text-xs text-surface-500">{{ $t('auth.forgotHint') }}</p>
      </template>
    </Card>
  </div>
</template>
