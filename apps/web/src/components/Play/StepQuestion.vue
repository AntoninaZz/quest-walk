<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { StepType } from '@quest/shared'
import type { StepQuestionProps } from '@/types/components/Play'

const props = defineProps<StepQuestionProps>()
const { t } = useI18n()

const isLogic = computed(() => props.step.type === StepType.Logic)
const typeLabel = computed(() => (isLogic.value ? t('step.logic') : t('step.walking')))
const typeIcon = computed(() => (isLogic.value ? 'pi pi-lightbulb' : 'pi pi-map-marker'))
const imageAlt = computed(() => t('editor.imageAlt', { position: props.step.position + 1 }))
</script>

<template>
  <div class="flex flex-col gap-3">
    <Tag :icon="typeIcon" :value="typeLabel" severity="secondary" class="self-start" />
    <p class="text-lg leading-relaxed whitespace-pre-line sm:text-xl">{{ step.question }}</p>
    <Image
      v-if="step.imageUrl"
      :src="step.imageUrl"
      :alt="imageAlt"
      preview
      image-class="max-h-80 w-full rounded-xl object-contain"
    />
  </div>
</template>
