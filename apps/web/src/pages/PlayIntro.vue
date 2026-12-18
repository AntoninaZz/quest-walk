<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { usePublicQuest } from '@/api/play'
import PlayIntroCard from '@/components/Play/PlayIntroCard.vue'
import QuestScope from '@/components/common/QuestScope.vue'

const route = useRoute()
const slug = computed(() => String(route.params.slug))
const { data: quest, isLoading, isError } = usePublicQuest(slug)
const accentColor = computed(() => quest.value?.color)
</script>

<template>
  <QuestScope :color="accentColor">
    <Skeleton v-if="isLoading" height="22rem" class="mx-auto max-w-xl" />
    <Message v-else-if="isError || !quest" severity="warn" class="mx-auto max-w-xl">{{ $t('notFound.text') }}</Message>
    <PlayIntroCard v-else :quest />
  </QuestScope>
</template>
