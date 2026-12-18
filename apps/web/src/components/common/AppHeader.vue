<script setup lang="ts">
import { useRouter } from 'vue-router'
import { RouteName } from '@/constants'
import useErrorToast from '@/composables/useErrorToast'
import useAuthStore from '@/stores/auth'
import LocaleSwitch from './LocaleSwitch.vue'
import ThemeToggle from './ThemeToggle.vue'

const auth = useAuthStore()
const router = useRouter()
const { showError } = useErrorToast()

const NAV_BUTTON_CLASS = 'max-sm:[&>.p-button-label]:hidden'

async function signOut(): Promise<void> {
  try {
    await auth.logout()
    await router.push({ name: RouteName.Home })
  } catch (error) {
    showError(error)
  }
}
</script>

<template>
  <header
    class="sticky top-0 z-10 border-b border-surface-200 bg-surface-0/90 backdrop-blur dark:border-surface-800 dark:bg-surface-900/90"
  >
    <div class="mx-auto flex h-14 max-w-5xl items-center gap-1 px-4">
      <RouterLink :to="{ name: RouteName.Home }" class="mr-auto flex items-center gap-2 font-semibold">
        <i class="pi pi-map-marker text-primary" />
        <span>{{ $t('app.name') }}</span>
      </RouterLink>

      <template v-if="auth.isSignedIn">
        <Button
          v-if="auth.isSuperadmin"
          as="router-link"
          :to="{ name: RouteName.Admin }"
          :label="$t('nav.admin')"
          icon="pi pi-cog"
          variant="text"
          size="small"
          :class="NAV_BUTTON_CLASS"
        />
        <Button
          as="router-link"
          :to="{ name: RouteName.Dashboard }"
          :label="$t('nav.myQuests')"
          icon="pi pi-list"
          variant="text"
          size="small"
          :class="NAV_BUTTON_CLASS"
        />
      </template>

      <Button
        v-if="auth.user"
        v-tooltip.bottom="$t('nav.profile')"
        as="router-link"
        :to="{ name: RouteName.Profile }"
        :label="auth.user.name"
        :aria-label="auth.user.name"
        icon="pi pi-user"
        variant="text"
        severity="secondary"
        size="small"
        :class="NAV_BUTTON_CLASS"
        class="max-w-40 [&>.p-button-label]:truncate"
      />
      <LocaleSwitch />
      <ThemeToggle />

      <Button
        v-if="auth.isSignedIn"
        v-tooltip.bottom="$t('nav.signOut')"
        :aria-label="$t('nav.signOut')"
        icon="pi pi-sign-out"
        variant="text"
        severity="secondary"
        rounded
        @click="signOut"
      />
      <Button v-else as="router-link" :to="{ name: RouteName.SignIn }" :label="$t('nav.signIn')" size="small" />
    </div>
  </header>
</template>
