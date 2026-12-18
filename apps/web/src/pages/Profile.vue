<script setup lang="ts">
import ChangePasswordForm from '@/components/Profile/ChangePasswordForm.vue'
import ProfileForm from '@/components/Profile/ProfileForm.vue'
import useAuthStore from '@/stores/auth'

const auth = useAuthStore()
</script>

<template>
  <div class="mx-auto max-w-md">
    <h1 class="mb-6 text-2xl font-semibold">{{ $t('profile.title') }}</h1>
    <div v-if="auth.user" class="flex flex-col gap-6">
      <Card>
        <template #content>
          <ProfileForm :key="auth.user.id" :user="auth.user" />
        </template>
      </Card>
      <Card>
        <template #title>{{ $t('profile.passwordTitle') }}</template>
        <template #content>
          <ChangePasswordForm :user="auth.user" />
        </template>
      </Card>
    </div>
  </div>
</template>
