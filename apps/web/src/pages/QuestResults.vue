<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useLeaderboard, useQuest, useQuestStats } from '@/api/quests'
import LeaderboardTable from '@/components/QuestResults/LeaderboardTable.vue'
import StatsSummary from '@/components/QuestResults/StatsSummary.vue'
import StepStatsTable from '@/components/QuestResults/StepStatsTable.vue'
import QuestScope from '@/components/common/QuestScope.vue'
import { RouteName } from '@/constants'

const route = useRoute()
const questId = computed(() => String(route.params.questId))
const { data: quest, isError } = useQuest(questId)
const { data: stats, isLoading: isStatsLoading } = useQuestStats(questId)
const { data: leaderboard, isLoading: isLeaderboardLoading } = useLeaderboard(questId)
const accentColor = computed(() => quest.value?.color)

const editorRoute = computed(() => ({ name: RouteName.QuestEditor, params: { questId: questId.value } }))
</script>

<template>
  <QuestScope :color="accentColor">
    <Message v-if="isError" severity="error">{{ $t('errors.not_found') }}</Message>

    <div v-else class="flex flex-col gap-6">
      <div>
        <RouterLink :to="editorRoute" class="text-sm text-surface-500 hover:underline">
          <i class="pi pi-arrow-left text-xs" />
          {{ quest?.title }}
        </RouterLink>
        <h1 class="mt-2 text-2xl font-semibold">{{ $t('results.title') }}</h1>
      </div>

      <Skeleton v-if="isStatsLoading" height="6rem" />
      <StatsSummary v-else-if="stats" :stats />

      <section>
        <h2 class="mb-3 text-lg font-semibold">{{ $t('results.leaderboard') }}</h2>
        <Skeleton v-if="isLeaderboardLoading" height="10rem" />
        <LeaderboardTable v-else :entries="leaderboard ?? []" />
      </section>

      <section v-if="stats">
        <h2 class="mb-3 text-lg font-semibold">{{ $t('results.stepsTitle') }}</h2>
        <StepStatsTable :stats />
      </section>
    </div>
  </QuestScope>
</template>
