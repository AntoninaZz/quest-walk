import {
  calculateStepPoints,
  ErrorCode,
  isAnswerCorrect,
  PlayStatus,
  StepOutcome,
  type AnswerInput,
  type AnswerResultDto,
  type PlayResultDto,
  type PlayStateDto
} from '@quest/shared'
import type { Db } from '../../db/client.ts'
import { AppError, notFound } from '../../lib/errors.ts'
import { publicImageUrl } from '../../lib/storage.ts'
import advancePlay from './queries/advancePlay.ts'
import findCompletedPlay from './queries/findCompletedPlay.ts'
import findTopRank from './queries/findTopRank.ts'
import getQuestAverage from './queries/getQuestAverage.ts'
import loadPlay, { type LoadedPlay } from './queries/loadPlay.ts'
import recordHintTaken from './queries/recordHintTaken.ts'
import recordWrongAttempt from './queries/recordWrongAttempt.ts'

// Absorbs network latency so an answer sent right before the deadline still counts.
const TIME_GRACE_SEC = 2

async function loadPlayOrThrow(db: Db, playId: string, playerId: string): Promise<LoadedPlay> {
  const play = await loadPlay(db, playId, playerId)
  if (!play) throw notFound()
  return play
}

function isTimedOut(play: LoadedPlay): boolean {
  const limit = play.step?.timeLimitSec
  return limit != null && play.elapsedSec >= limit + TIME_GRACE_SEC
}

function toPlayState(env: Env, play: LoadedPlay): PlayStateDto {
  const { step } = play
  const state = {
    id: play.id,
    slug: play.slug,
    status: play.status,
    color: play.color,
    stepCount: play.stepCount,
    score: play.score,
    serverNow: play.serverNow
  }
  if (play.status !== PlayStatus.InProgress || !step) return { ...state, step: null }

  return {
    ...state,
    step: {
      position: step.position,
      type: step.type,
      question: step.question,
      imageUrl: publicImageUrl(env, step.imageKey),
      timeLimitSec: step.timeLimitSec,
      maxAttempts: step.maxAttempts,
      attemptsUsed: play.attempts,
      hints: step.hints.slice(0, play.hintsTaken).map(hint => hint.text),
      hintCount: step.hints.length,
      nextHintAfterSec: step.hints[play.hintsTaken]?.unlockAfterSec ?? null,
      startedAt: play.stepStartedAt.toISOString()
    }
  }
}

// A step whose time ran out (or that the author deleted) is closed lazily, on the next read.
async function closeExpiredStep(db: Db, play: LoadedPlay): Promise<boolean> {
  if (play.status !== PlayStatus.InProgress) return false
  if (play.step && !isTimedOut(play)) return false
  await db.transaction(tx => advancePlay(tx, play, { outcome: StepOutcome.Timeout, points: 0, newWrongAttempts: 0 }))
  return true
}

export async function getPlayState(db: Db, env: Env, playId: string, playerId: string): Promise<PlayStateDto> {
  const play = await loadPlayOrThrow(db, playId, playerId)
  if (!(await closeExpiredStep(db, play))) return toPlayState(env, play)
  return toPlayState(env, await loadPlayOrThrow(db, playId, playerId))
}

async function applyAnswer(
  db: Db,
  play: LoadedPlay,
  { position, answer }: AnswerInput
): Promise<Omit<AnswerResultDto, 'state'>> {
  const { step } = play
  if (play.status !== PlayStatus.InProgress || !step || step.position !== position) {
    throw new AppError(ErrorCode.PlayStateChanged, 409)
  }

  if (await closeExpiredStep(db, play)) return { correct: false, outcome: StepOutcome.Timeout, points: 0 }

  if (isAnswerCorrect(answer, step.answers, step.fuzzy)) {
    const points = calculateStepPoints({
      type: step.type,
      points: step.points,
      wrongPenalty: step.wrongPenalty,
      wrongAttempts: play.attempts,
      elapsedSec: play.elapsedSec,
      timeLimitSec: step.timeLimitSec
    })
    await db.transaction(tx => advancePlay(tx, play, { outcome: StepOutcome.Solved, points, newWrongAttempts: 0 }))
    return { correct: true, outcome: StepOutcome.Solved, points }
  }

  if (step.maxAttempts !== null && play.attempts + 1 >= step.maxAttempts) {
    await db.transaction(tx =>
      advancePlay(tx, play, { outcome: StepOutcome.AttemptsExhausted, points: 0, newWrongAttempts: 1 })
    )
    return { correct: false, outcome: StepOutcome.AttemptsExhausted, points: 0 }
  }

  await recordWrongAttempt(db, play)
  return { correct: false, outcome: null, points: 0 }
}

interface QuestPlayRef {
  slug: string
  playId: string
  playerId: string
}

export async function submitAnswer(
  db: Db,
  env: Env,
  { slug, playId, playerId }: QuestPlayRef,
  answer: AnswerInput
): Promise<AnswerResultDto> {
  const play = await loadPlayOrThrow(db, playId, playerId)
  // The rate limit is keyed by this slug, so it must really be the play's quest.
  if (play.slug !== slug) throw notFound()
  const result = await applyAnswer(db, play, answer)
  return { ...result, state: toPlayState(env, await loadPlayOrThrow(db, playId, playerId)) }
}

// Hints are revealed only on request, one at a time, once their unlock time has passed.
export async function takeHint(
  db: Db,
  env: Env,
  playId: string,
  playerId: string,
  position: number
): Promise<PlayStateDto> {
  const play = await loadPlayOrThrow(db, playId, playerId)
  if (play.status !== PlayStatus.InProgress || !play.step || play.step.position !== position) {
    throw new AppError(ErrorCode.PlayStateChanged, 409)
  }
  if (await closeExpiredStep(db, play)) throw new AppError(ErrorCode.PlayStateChanged, 409)

  const nextHint = play.step.hints[play.hintsTaken]
  if (!nextHint || play.elapsedSec < nextHint.unlockAfterSec) throw new AppError(ErrorCode.HintLocked, 409)

  await recordHintTaken(db, play)
  return toPlayState(env, await loadPlayOrThrow(db, playId, playerId))
}

export async function getPlayResult(db: Db, playId: string, playerId: string): Promise<PlayResultDto> {
  const play = await findCompletedPlay(db, playId, playerId)
  if (!play) throw notFound()
  const durationSec = play.durationSec ?? 0

  const [topRank, average] = await Promise.all([
    play.isRanked && play.showTop3 ? findTopRank(db, play.questId, play.id) : null,
    play.showStats ? getQuestAverage(db, play.questId) : null
  ])
  return {
    slug: play.slug,
    color: play.color,
    questTitle: play.questTitle,
    outroText: play.outroText,
    nickname: play.nickname,
    score: play.score,
    durationSec,
    wrongAttempts: play.wrongAttempts,
    isRanked: play.isRanked,
    topRank,
    average
  }
}
