import type { ErrorCode, PlayStatus, QuestColor, StepOutcome, StepType, UserRole } from './constants.ts'
import type { SettingsInput, StepInput, UpdateQuestInput } from './schemas.ts'

export interface ApiErrorDto {
  error: ErrorCode
  issues?: { path: string; message: string }[]
}

export interface UserDto {
  id: string
  email: string
  name: string
  role: UserRole
}

export interface QuestSummaryDto {
  id: string
  slug: string
  title: string
  isPublished: boolean
  color: QuestColor
  stepCount: number
  playCount: number
  completedCount: number
  updatedAt: string
}

export interface StepDto extends StepInput {
  id: string
  position: number
  imageUrl: string | null
}

export interface QuestDto extends UpdateQuestInput {
  id: string
  slug: string
  steps: StepDto[]
}

export interface PublicQuestDto {
  slug: string
  title: string
  description: string
  introText: string
  authorName: string
  color: QuestColor
  stepCount: number
  activePlayId: string | null
}

export interface PlayStepDto {
  position: number
  type: StepType
  question: string
  imageUrl: string | null
  timeLimitSec: number | null
  maxAttempts: number | null
  attemptsUsed: number
  // Only hints the player chose to take; the rest stay on the server.
  hints: string[]
  hintCount: number
  nextHintAfterSec: number | null
  startedAt: string
}

export interface PlayStateDto {
  id: string
  slug: string
  status: PlayStatus
  color: QuestColor
  stepCount: number
  score: number
  serverNow: string
  step: PlayStepDto | null
}

export interface AnswerResultDto {
  correct: boolean
  outcome: StepOutcome | null
  points: number
  state: PlayStateDto
}

export interface QuestAverageDto {
  playerCount: number
  avgScore: number
  avgDurationSec: number
}

export interface PlayResultDto {
  slug: string
  color: QuestColor
  questTitle: string
  outroText: string
  nickname: string | null
  score: number
  durationSec: number
  wrongAttempts: number
  isRanked: boolean
  topRank: number | null
  average: QuestAverageDto | null
}

export interface LeaderboardEntryDto {
  rank: number
  playId: string
  nickname: string | null
  score: number
  durationSec: number
  wrongAttempts: number
  finishedAt: string
}

export interface StepStatsDto {
  stepId: string
  position: number
  question: string
  reached: number
  solved: number
  timedOut: number
  attemptsExhausted: number
  avgWrong: number
  avgHints: number
  avgDurationSec: number
}

export interface QuestStatsDto {
  started: number
  completed: number
  avgScore: number
  avgDurationSec: number
  steps: StepStatsDto[]
}

export type SettingsDto = SettingsInput

export interface AdminUserDto {
  id: string
  email: string
  name: string
  role: UserRole
  questCount: number
  createdAt: string
}

export interface ResetPasswordResultDto {
  temporaryPassword: string
}

export interface CreatedDto {
  id: string
}

export interface SavedStepDto {
  id: string
  position: number
}

export interface UpdatedQuestDto {
  id: string
  isPublished: boolean
}

export interface StepImageDto {
  imageUrl: string | null
}
