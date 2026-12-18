<script setup lang="ts">
import { computed } from 'vue'
import { DEFAULT_QUEST_COLOR } from '@/plugins/theme'
import type { QuestScopeProps } from '@/types/components/QuestScope'

const props = defineProps<QuestScopeProps>()

const accent = computed(() => props.color ?? DEFAULT_QUEST_COLOR)
</script>

<!-- Everything inside uses the quest's accent color; the rest of the app keeps the default one. -->
<template>
  <div :data-quest-accent="accent">
    <slot />
  </div>
</template>
