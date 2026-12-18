<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { usePlayResult } from '@/api/play'
import ResultCard from '@/components/Play/ResultCard.vue'
import QuestScope from '@/components/common/QuestScope.vue'

const route = useRoute()
const playId = computed(() => String(route.params.playId))
const { data: result, isLoading, isError } = usePlayResult(playId)
const accentColor = computed(() => result.value?.color)
</script>

<template>
  <QuestScope :color="accentColor">
    <Skeleton v-if="isLoading" height="24rem" class="mx-auto max-w-xl" />
    <Message v-else-if="isError || !result" severity="warn" class="mx-auto max-w-xl">{{ $t('notFound.text') }}</Message>
    <ResultCard v-else :result />
  </QuestScope>
</template>
