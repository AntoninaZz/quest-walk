export enum UserRole {
  User = 'user',
  Superadmin = 'superadmin'
}

export enum StepType {
  Logic = 'logic',
  Walking = 'walking'
}

export enum PlayStatus {
  InProgress = 'in_progress',
  Completed = 'completed'
}

export enum StepOutcome {
  Solved = 'solved',
  Timeout = 'timeout',
  AttemptsExhausted = 'attempts_exhausted'
}

// A limited palette keeps every quest readable in both themes; values are PrimeVue palette names.
export enum QuestColor {
  Emerald = 'emerald',
  Teal = 'teal',
  Sky = 'sky',
  Blue = 'blue',
  Indigo = 'indigo',
  Violet = 'violet',
  Pink = 'pink',
  Rose = 'rose',
  Orange = 'orange',
  Amber = 'amber'
}

export enum ErrorCode {
  ValidationFailed = 'validation_failed',
  Unauthorized = 'unauthorized',
  Forbidden = 'forbidden',
  NotFound = 'not_found',
  EmailTaken = 'email_taken',
  InvalidCredentials = 'invalid_credentials',
  WrongPassword = 'wrong_password',
  RateLimited = 'rate_limited',
  QuestLimitReached = 'quest_limit_reached',
  StepLimitReached = 'step_limit_reached',
  PlayStateChanged = 'play_state_changed',
  HintLocked = 'hint_locked',
  ImageInvalid = 'image_invalid',
  ServerError = 'server_error'
}

export const LIMITS = {
  emailMax: 254,
  nameMax: 60,
  passwordMin: 10,
  passwordMax: 128,
  titleMax: 120,
  descriptionMax: 2000,
  textMax: 4000,
  hintMax: 1000,
  answerMax: 200,
  answersMax: 20,
  hintsMax: 3,
  stepsMax: 50,
  nicknameMax: 32,
  pointsMax: 10_000,
  attemptsMax: 100,
  timeLimitMinSec: 10,
  timeLimitMaxSec: 86_400,
  imageMaxBytes: 1_000_000,
  leaderboardSize: 200
} as const

export const IMAGE_CONTENT_TYPES = ['image/webp', 'image/jpeg', 'image/png'] as const

export const SPEED_BONUS_WINDOW_SEC = 600
