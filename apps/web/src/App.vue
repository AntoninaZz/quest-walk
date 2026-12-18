<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import AppHeader from '@/components/common/AppHeader.vue'

const route = useRoute()

const isBare = computed(() => route.meta.bare === true)
const mainClass = computed(() => (isBare.value ? '' : 'mx-auto w-full max-w-5xl px-4 pt-6 pb-16'))
</script>

<template>
  <Toast position="top-center" />
  <ConfirmDialog />
  <AppHeader v-if="!isBare" />
  <main :class="mainClass">
    <RouterView />
  </main>
</template>
