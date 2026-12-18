<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import type { FieldErrorProps } from '@/types/components/FieldError'

const props = defineProps<FieldErrorProps>()
const { t, te } = useI18n()

// Shared schemas carry i18n keys for custom rules; built-in zod messages are already localized.
const message = computed(() => {
  const raw = props.state?.error?.message
  if (!raw) return ''
  return te(raw) ? t(raw) : raw
})
</script>

<template>
  <Message v-if="state?.invalid && message" severity="error" size="small" variant="simple">{{ message }}</Message>
</template>
