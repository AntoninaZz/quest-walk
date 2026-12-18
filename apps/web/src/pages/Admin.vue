<script setup lang="ts">
import { useSettings } from '@/api/admin'
import SettingsForm from '@/components/Admin/SettingsForm.vue'
import UsersTable from '@/components/Admin/UsersTable.vue'

const { data: settings, isLoading } = useSettings()
</script>

<template>
  <h1 class="mb-6 text-2xl font-semibold">{{ $t('admin.title') }}</h1>
  <div class="flex flex-col gap-6">
    <Panel :header="$t('admin.settings')">
      <Skeleton v-if="isLoading" height="5rem" />
      <SettingsForm v-else-if="settings" :settings />
    </Panel>
    <Panel :header="$t('admin.users')">
      <UsersTable />
    </Panel>
  </div>
</template>
