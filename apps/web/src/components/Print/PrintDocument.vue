<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import type { PrintDocumentProps } from '@/types/components/Print'
import PrintStep from './PrintStep.vue'

const props = defineProps<PrintDocumentProps>()
const { t } = useI18n()

const versionLabel = computed(() => (props.withAnswers ? t('print.withAnswers') : t('print.forPlayers')))
</script>

<!-- Every `data-pdf-block` is rasterized on its own, so page breaks never cut through a step. -->
<template>
  <div class="bg-white p-8 text-black">
    <header data-pdf-block class="pb-4">
      <p class="text-xs tracking-wide text-surface-500 uppercase">{{ versionLabel }}</p>
      <h1 class="mt-1 text-3xl font-bold">{{ quest.title }}</h1>
      <p v-if="quest.description" class="mt-2 text-surface-600">{{ quest.description }}</p>
      <p v-if="quest.introText" class="mt-4 whitespace-pre-line italic">{{ quest.introText }}</p>
    </header>
    <PrintStep v-for="step in quest.steps" :key="step.id" data-pdf-block :step :with-answers />
    <p
      v-if="withAnswers && quest.outroText"
      data-pdf-block
      class="border-t border-surface-300 pt-5 whitespace-pre-line italic"
    >
      {{ quest.outroText }}
    </p>
  </div>
</template>
