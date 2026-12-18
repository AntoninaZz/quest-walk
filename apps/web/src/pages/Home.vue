<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { RouteName } from '@/constants'
import useAuthStore from '@/stores/auth'

const auth = useAuthStore()
const { t } = useI18n()

const ctaLabel = computed(() => (auth.isSignedIn ? t('home.ctaSignedIn') : t('home.cta')))
const ctaRoute = computed(() => ({ name: auth.isSignedIn ? RouteName.Dashboard : RouteName.SignUp }))
const features = computed(() => [
  { icon: 'pi pi-pencil', title: t('home.steps.createTitle'), text: t('home.steps.createText') },
  { icon: 'pi pi-share-alt', title: t('home.steps.shareTitle'), text: t('home.steps.shareText') },
  { icon: 'pi pi-flag', title: t('home.steps.playTitle'), text: t('home.steps.playText') }
])
</script>

<template>
  <section class="py-10 text-center sm:py-16">
    <h1 class="mx-auto max-w-2xl text-3xl font-bold tracking-tight sm:text-5xl">{{ $t('home.title') }}</h1>
    <p class="mx-auto mt-4 max-w-xl text-surface-600 sm:text-lg dark:text-surface-300">{{ $t('home.subtitle') }}</p>
    <Button
      as="router-link"
      :to="ctaRoute"
      :label="ctaLabel"
      icon="pi pi-arrow-right"
      icon-pos="right"
      size="large"
      class="mt-8"
    />
  </section>

  <section>
    <h2 class="mb-4 text-center text-xl font-semibold">{{ $t('home.howTitle') }}</h2>
    <div class="grid gap-4 sm:grid-cols-3">
      <Card v-for="feature in features" :key="feature.title">
        <template #content>
          <i :class="feature.icon" class="mb-3 text-2xl text-primary" />
          <h3 class="mb-1 font-semibold">{{ feature.title }}</h3>
          <p class="text-sm text-surface-600 dark:text-surface-300">{{ feature.text }}</p>
        </template>
      </Card>
    </div>
  </section>
</template>
