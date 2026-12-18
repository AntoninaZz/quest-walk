<script setup lang="ts">
import { computed, nextTick, ref, useTemplateRef } from 'vue'
import { useI18n } from 'vue-i18n'
import PrintDocument from '@/components/Print/PrintDocument.vue'
import { RouteName } from '@/constants'
import useCopyLink from '@/composables/useCopyLink'
import useErrorToast from '@/composables/useErrorToast'
import type { QuestProps } from '@/types/components/QuestEditor'
import exportPdf from '@/utils/exportPdf'

const UNSAFE_FILE_NAME_CHARS = /[\\/:*?"<>|]+/g

const props = defineProps<QuestProps>()
const { t } = useI18n()
const { copyQuestLink } = useCopyLink()
const { showError } = useErrorToast()

// The document is rendered off-screen only while a PDF is being built.
const pdfWithAnswers = ref<boolean | null>(null)
const pdfRoot = useTemplateRef<HTMLElement>('pdfRoot')

const isExporting = computed(() => pdfWithAnswers.value !== null)
const playRoute = computed(() => ({ name: RouteName.PlayIntro, params: { slug: props.quest.slug } }))
const resultsRoute = computed(() => ({ name: RouteName.QuestResults, params: { questId: props.quest.id } }))

function pdfFileName(withAnswers: boolean): string {
  const suffix = withAnswers ? t('print.fileAnswers') : t('print.filePlayers')
  return `${props.quest.title.replace(UNSAFE_FILE_NAME_CHARS, ' ').trim()} — ${suffix}.pdf`
}

async function downloadPdf(withAnswers: boolean): Promise<void> {
  if (isExporting.value) return
  pdfWithAnswers.value = withAnswers
  try {
    await nextTick()
    if (pdfRoot.value) await exportPdf(pdfRoot.value, pdfFileName(withAnswers))
  } catch (error) {
    showError(error)
  } finally {
    pdfWithAnswers.value = null
  }
}
</script>

<template>
  <div class="flex flex-wrap gap-2">
    <Button
      as="router-link"
      :to="playRoute"
      target="_blank"
      :label="$t('editor.preview')"
      icon="pi pi-play"
      size="small"
    />
    <Button
      :label="$t('common.copyLink')"
      icon="pi pi-link"
      size="small"
      severity="secondary"
      variant="outlined"
      @click="copyQuestLink(quest.slug)"
    />
    <Button
      as="router-link"
      :to="resultsRoute"
      :label="$t('editor.results')"
      icon="pi pi-chart-bar"
      size="small"
      severity="secondary"
      variant="outlined"
    />
    <Button
      :label="$t('editor.printAnswers')"
      icon="pi pi-download"
      size="small"
      severity="secondary"
      variant="text"
      :loading="pdfWithAnswers === true"
      :disabled="isExporting"
      @click="downloadPdf(true)"
    />
    <Button
      :label="$t('editor.printPlayers')"
      icon="pi pi-download"
      size="small"
      severity="secondary"
      variant="text"
      :loading="pdfWithAnswers === false"
      :disabled="isExporting"
      @click="downloadPdf(false)"
    />
  </div>
  <div v-if="isExporting" ref="pdfRoot" aria-hidden="true" class="fixed top-0 -left-[10000px] w-[794px]">
    <PrintDocument :quest :with-answers="pdfWithAnswers === true" />
  </div>
</template>
