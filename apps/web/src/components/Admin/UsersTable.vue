<script setup lang="ts">
import { onUnmounted, ref, watch } from 'vue'
import { DateTime } from 'luxon'
import { useConfirm } from 'primevue/useconfirm'
import { useI18n } from 'vue-i18n'
import { UserRole, type AdminUserDto } from '@quest/shared'
import { useResetPassword, useUsers } from '@/api/admin'
import useErrorToast from '@/composables/useErrorToast'

const SEARCH_DEBOUNCE_MS = 300

const confirm = useConfirm()
const { t } = useI18n()
const { showError } = useErrorToast()

const searchInput = ref('')
const search = ref('')
const temporaryPassword = ref('')
const { data: users, isLoading } = useUsers(search)
const { mutate: resetPassword, isPending: isResetting } = useResetPassword()

let searchTimer: ReturnType<typeof setTimeout> | undefined

function roleSeverity(role: UserRole): string {
  return role === UserRole.Superadmin ? 'warn' : 'secondary'
}

function roleLabel(role: UserRole): string {
  return role === UserRole.Superadmin ? t('admin.roleSuperadmin') : t('admin.roleUser')
}

function formatDate(iso: string): string {
  return DateTime.fromISO(iso).toLocaleString(DateTime.DATE_MED)
}

function confirmReset(user: AdminUserDto): void {
  confirm.require({
    header: t('admin.resetPassword'),
    message: t('admin.resetConfirm', { email: user.email }),
    acceptProps: { label: t('admin.resetPassword'), severity: 'danger' },
    rejectProps: { label: t('common.cancel'), severity: 'secondary', variant: 'text' },
    accept: () =>
      resetPassword(user.id, {
        onSuccess: result => (temporaryPassword.value = result.temporaryPassword),
        onError: showError
      })
  })
}

watch(searchInput, value => {
  clearTimeout(searchTimer)
  searchTimer = setTimeout(() => (search.value = value.trim()), SEARCH_DEBOUNCE_MS)
})
onUnmounted(() => clearTimeout(searchTimer))
</script>

<template>
  <div class="flex flex-col gap-3">
    <IconField>
      <InputIcon class="pi pi-search" />
      <InputText v-model="searchInput" :placeholder="$t('admin.search')" :aria-label="$t('admin.search')" fluid />
    </IconField>
    <DataTable :value="users" :loading="isLoading" size="small" scrollable>
      <template #empty>{{ $t('common.noData') }}</template>
      <Column field="email" :header="$t('admin.email')" class="break-all" />
      <Column field="name" :header="$t('admin.name')" class="max-sm:hidden" />
      <Column :header="$t('admin.role')">
        <template #body="{ data }">
          <Tag :value="roleLabel(data.role)" :severity="roleSeverity(data.role)" />
        </template>
      </Column>
      <Column field="questCount" :header="$t('admin.quests')" class="tabular-nums" />
      <Column :header="$t('admin.createdAt')" class="whitespace-nowrap max-md:hidden">
        <template #body="{ data }">{{ formatDate(data.createdAt) }}</template>
      </Column>
      <Column class="w-12">
        <template #body="{ data }">
          <Button
            v-tooltip.left="$t('admin.resetPassword')"
            :aria-label="$t('admin.resetPassword')"
            icon="pi pi-key"
            variant="text"
            severity="secondary"
            :disabled="isResetting"
            @click="confirmReset(data)"
          />
        </template>
      </Column>
    </DataTable>

    <Dialog
      :visible="!!temporaryPassword"
      :header="$t('admin.tempPassword')"
      modal
      class="w-[min(26rem,calc(100vw-2rem))]"
      @update:visible="temporaryPassword = ''"
    >
      <p class="mb-3 text-sm text-surface-500">{{ $t('admin.tempPasswordHint') }}</p>
      <InputText :model-value="temporaryPassword" readonly fluid class="font-mono" />
    </Dialog>
  </div>
</template>
