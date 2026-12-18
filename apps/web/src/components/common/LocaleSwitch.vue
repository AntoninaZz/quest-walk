<script setup lang="ts">
import { computed } from 'vue'
import { AppLocale } from '@/constants'
import usePreferencesStore from '@/stores/preferences'

const preferences = usePreferencesStore()

const nextLocale = computed(() => (preferences.locale === AppLocale.En ? AppLocale.Uk : AppLocale.En))
</script>

<template>
  <Button
    :label="nextLocale.toUpperCase()"
    :aria-label="$t('nav.language')"
    variant="text"
    severity="secondary"
    size="small"
    @click="preferences.setLocale(nextLocale)"
  />
</template>
