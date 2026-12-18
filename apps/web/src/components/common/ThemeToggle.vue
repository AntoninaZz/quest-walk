<script setup lang="ts">
import { computed } from 'vue'
import { ThemeMode } from '@/constants'
import usePreferencesStore from '@/stores/preferences'

const preferences = usePreferencesStore()

const icon = computed(() => (preferences.theme === ThemeMode.Dark ? 'pi pi-sun' : 'pi pi-moon'))
</script>

<template>
  <Button
    :icon="icon"
    :aria-label="$t('nav.toggleTheme')"
    variant="text"
    severity="secondary"
    rounded
    @click="preferences.toggleTheme"
  />
</template>
