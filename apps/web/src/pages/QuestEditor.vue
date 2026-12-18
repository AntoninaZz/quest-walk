<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'
import type { QuestColor } from '@quest/shared'
import { useQuest } from '@/api/quests'
import EditorToolbar from '@/components/QuestEditor/EditorToolbar.vue'
import QuestSettingsForm from '@/components/QuestEditor/QuestSettingsForm.vue'
import StepList from '@/components/QuestEditor/StepList.vue'
import QuestScope from '@/components/common/QuestScope.vue'
import { RouteName } from '@/constants'

const route = useRoute()
const questId = computed(() => String(route.params.questId))
const { data: quest, isLoading, isError } = useQuest(questId)
// The settings form previews a color before it is saved.
const previewColor = ref<QuestColor | null>(null)
const accentColor = computed(() => previewColor.value ?? quest.value?.color)
</script>

<template>
  <QuestScope :color="accentColor">
    <div v-if="isLoading" class="flex flex-col gap-4">
      <Skeleton height="2rem" width="60%" />
      <Skeleton height="20rem" />
    </div>

    <Message v-else-if="isError || !quest" severity="error">{{ $t('errors.not_found') }}</Message>

    <div v-else class="flex flex-col gap-6">
      <div class="flex flex-col gap-3">
        <RouterLink :to="{ name: RouteName.Dashboard }" class="text-sm text-surface-500 hover:underline">
          <i class="pi pi-arrow-left text-xs" />
          {{ $t('nav.myQuests') }}
        </RouterLink>
        <h1 class="text-2xl font-semibold break-words">{{ quest.title }}</h1>
        <EditorToolbar :quest />
      </div>
      <Panel :header="$t('editor.settings')" toggleable>
        <QuestSettingsForm :key="quest.id" :quest @preview-color="previewColor = $event" />
      </Panel>
      <StepList :quest />
    </div>
  </QuestScope>
</template>
