<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { RouteName } from '@/constants'
import useCopyLink from '@/composables/useCopyLink'
import type { QuestCardEmits, QuestCardProps } from '@/types/components/Dashboard'
import questColorSwatch from '@/utils/questColorSwatch'

const props = defineProps<QuestCardProps>()
const emit = defineEmits<QuestCardEmits>()
const { t } = useI18n()
const { copyQuestLink } = useCopyLink()

const statusLabel = computed(() => (props.quest.isPublished ? t('dashboard.published') : t('dashboard.draft')))
const statusSeverity = computed(() => (props.quest.isPublished ? 'success' : 'secondary'))
const swatchClass = computed(() => questColorSwatch(props.quest.color))
const editorRoute = computed(() => ({ name: RouteName.QuestEditor, params: { questId: props.quest.id } }))
const resultsRoute = computed(() => ({ name: RouteName.QuestResults, params: { questId: props.quest.id } }))
const counters = computed(() => [
  { label: t('dashboard.steps'), value: props.quest.stepCount },
  { label: t('dashboard.plays'), value: props.quest.playCount },
  { label: t('dashboard.completed'), value: props.quest.completedCount }
])
</script>

<template>
  <Card class="h-full">
    <template #title>
      <div class="flex items-start justify-between gap-2">
        <RouterLink :to="editorRoute" class="flex items-start gap-2 hover:underline">
          <span :class="swatchClass" class="mt-2 size-2.5 shrink-0 rounded-full" />
          <span class="line-clamp-2">{{ quest.title }}</span>
        </RouterLink>
        <Tag :value="statusLabel" :severity="statusSeverity" />
      </div>
    </template>
    <template #content>
      <dl class="grid grid-cols-3 gap-2 text-center">
        <div v-for="counter in counters" :key="counter.label" class="rounded-lg bg-surface-100 p-2 dark:bg-surface-800">
          <dt class="text-xs text-surface-500">{{ counter.label }}</dt>
          <dd class="text-lg font-semibold">{{ counter.value }}</dd>
        </div>
      </dl>
    </template>
    <template #footer>
      <div class="flex flex-wrap gap-1">
        <Button as="router-link" :to="editorRoute" :label="$t('common.edit')" icon="pi pi-pencil" size="small" />
        <Button
          as="router-link"
          :to="resultsRoute"
          :label="$t('dashboard.results')"
          icon="pi pi-chart-bar"
          size="small"
          severity="secondary"
          variant="outlined"
        />
        <Button
          v-tooltip.top="$t('common.copyLink')"
          :aria-label="$t('common.copyLink')"
          icon="pi pi-link"
          size="small"
          severity="secondary"
          variant="text"
          @click="copyQuestLink(quest.slug)"
        />
        <Button
          v-tooltip.top="$t('common.delete')"
          :aria-label="$t('common.delete')"
          icon="pi pi-trash"
          size="small"
          severity="danger"
          variant="text"
          class="ml-auto"
          @click="emit('delete', quest)"
        />
      </div>
    </template>
  </Card>
</template>
