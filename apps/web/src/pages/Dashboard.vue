<script setup lang="ts">
import { useTemplateRef } from 'vue'
import { useConfirm } from 'primevue/useconfirm'
import { useI18n } from 'vue-i18n'
import type { QuestSummaryDto } from '@quest/shared'
import { useDeleteQuest, useMyQuests } from '@/api/quests'
import CreateQuestDialog from '@/components/Dashboard/CreateQuestDialog.vue'
import QuestCard from '@/components/Dashboard/QuestCard.vue'
import useErrorToast from '@/composables/useErrorToast'

const SKELETON_COUNT = 3

const createDialog = useTemplateRef('createDialog')
const confirm = useConfirm()
const { t } = useI18n()
const { showError, showSuccess } = useErrorToast()
const { data: quests, isLoading } = useMyQuests()
const { mutate: deleteQuest } = useDeleteQuest()

function confirmDelete(quest: QuestSummaryDto): void {
  confirm.require({
    header: t('common.confirmTitle'),
    message: t('dashboard.deleteConfirm', { title: quest.title }),
    acceptProps: { label: t('common.delete'), severity: 'danger' },
    rejectProps: { label: t('common.cancel'), severity: 'secondary', variant: 'text' },
    accept: () => deleteQuest(quest.id, { onSuccess: () => showSuccess(t('common.deleted')), onError: showError })
  })
}
</script>

<template>
  <div class="mb-6 flex items-center justify-between gap-4">
    <h1 class="text-2xl font-semibold">{{ $t('dashboard.title') }}</h1>
    <Button :label="$t('dashboard.newQuest')" icon="pi pi-plus" @click="createDialog?.open()" />
  </div>

  <div v-if="isLoading" class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
    <Skeleton v-for="index in SKELETON_COUNT" :key="index" height="12rem" />
  </div>

  <div v-else-if="quests?.length" class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
    <QuestCard v-for="quest in quests" :key="quest.id" :quest @delete="confirmDelete" />
  </div>

  <div v-else class="rounded-xl border border-dashed border-surface-300 p-10 text-center dark:border-surface-700">
    <i class="pi pi-map text-4xl text-surface-400" />
    <p class="mt-3 font-medium">{{ $t('dashboard.empty') }}</p>
    <p class="mt-1 text-sm text-surface-500">{{ $t('dashboard.emptyHint') }}</p>
    <Button :label="$t('dashboard.newQuest')" icon="pi pi-plus" class="mt-4" @click="createDialog?.open()" />
  </div>

  <CreateQuestDialog ref="createDialog" />
</template>
