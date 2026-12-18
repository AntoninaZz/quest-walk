import type { LeaderboardEntryDto, QuestStatsDto } from '@quest/shared'

export interface StatsProps {
  stats: QuestStatsDto
}

export interface LeaderboardProps {
  entries: LeaderboardEntryDto[]
}
