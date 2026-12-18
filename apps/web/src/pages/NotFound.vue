<script setup lang="ts">
import { RouteName } from '@/constants'
</script>

<template>
  <div class="py-16 text-center">
    <i class="pi pi-compass text-5xl text-surface-400" />
    <h1 class="mt-4 text-2xl font-semibold">{{ $t('notFound.title') }}</h1>
    <p class="mt-2 text-surface-500">{{ $t('notFound.text') }}</p>
    <Button as="router-link" :to="{ name: RouteName.Home }" :label="$t('notFound.home')" class="mt-6" />
  </div>
</template>
