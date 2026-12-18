<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { PASSWORD_RULES } from '@quest/shared'
import type { PasswordChecklistProps } from '@/types/components/PasswordChecklist'

const props = defineProps<PasswordChecklistProps>()
const { t } = useI18n()

// The same rules the schema enforces, shown live so the user sees what is still missing.
const items = computed(() =>
  PASSWORD_RULES.filter(rule => rule.isChecklist).map(rule => {
    const isMet = rule.test(props.password)
    return {
      key: rule.key,
      label: t(`validation.${rule.key}`),
      icon: isMet ? 'pi pi-check-circle text-green-600 dark:text-green-400' : 'pi pi-circle text-surface-400',
      textClass: isMet ? 'text-surface-700 dark:text-surface-200' : 'text-surface-500'
    }
  })
)
</script>

<template>
  <ul class="grid grid-cols-2 gap-x-3 gap-y-1 text-xs">
    <li v-for="item in items" :key="item.key" :class="item.textClass" class="flex items-center gap-1.5">
      <i :class="item.icon" class="text-xs" />
      {{ item.label }}
    </li>
  </ul>
</template>
