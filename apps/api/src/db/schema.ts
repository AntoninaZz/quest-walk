import { relations, sql } from 'drizzle-orm'
import {
  boolean,
  check,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  primaryKey,
  uniqueIndex,
  smallint,
  text,
  timestamp,
  uuid
} from 'drizzle-orm/pg-core'
import { PlayStatus, QuestColor, StepOutcome, StepType, UserRole, type HintInput } from '@quest/shared'

const createdAt = () => timestamp({ withTimezone: true }).notNull().defaultNow()

export const userRole = pgEnum('user_role', [UserRole.User, UserRole.Superadmin])
export const questColor = pgEnum('quest_color', [
  QuestColor.Emerald,
  QuestColor.Teal,
  QuestColor.Sky,
  QuestColor.Blue,
  QuestColor.Indigo,
  QuestColor.Violet,
  QuestColor.Pink,
  QuestColor.Rose,
  QuestColor.Orange,
  QuestColor.Amber
])
export const stepType = pgEnum('step_type', [StepType.Logic, StepType.Walking])
export const playStatus = pgEnum('play_status', [PlayStatus.InProgress, PlayStatus.Completed])
export const stepOutcome = pgEnum('step_outcome', [
  StepOutcome.Solved,
  StepOutcome.Timeout,
  StepOutcome.AttemptsExhausted
])

export const users = pgTable('users', {
  id: uuid().primaryKey().defaultRandom(),
  email: text().notNull().unique(),
  name: text().notNull(),
  passwordHash: text().notNull(),
  role: userRole().notNull().default(UserRole.User),
  createdAt: createdAt()
})

export const authSessions = pgTable(
  'auth_sessions',
  {
    // SHA-256 of the cookie token, so a leaked table can't be replayed.
    id: text().primaryKey(),
    userId: uuid()
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    expiresAt: timestamp({ withTimezone: true }).notNull(),
    createdAt: createdAt()
  },
  t => [index().on(t.userId), index().on(t.expiresAt)]
)

export const settings = pgTable(
  'settings',
  {
    id: smallint().primaryKey().default(1),
    abandonedPlayRetentionDays: integer().notNull().default(7),
    completedPlayRetentionDays: integer().notNull().default(365),
    maxQuestsPerUser: integer().notNull().default(20),
    updatedAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
    updatedBy: uuid().references(() => users.id, { onDelete: 'set null' })
  },
  t => [check('settings_singleton', sql`${t.id} = 1`)]
)

export const quests = pgTable(
  'quests',
  {
    id: uuid().primaryKey().defaultRandom(),
    authorId: uuid()
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    slug: text().notNull().unique(),
    title: text().notNull(),
    description: text().notNull().default(''),
    introText: text().notNull().default(''),
    outroText: text().notNull().default(''),
    isPublished: boolean().notNull().default(false),
    showStats: boolean().notNull().default(true),
    showTop3: boolean().notNull().default(true),
    color: questColor().notNull().default(QuestColor.Emerald),
    createdAt: createdAt(),
    updatedAt: timestamp({ withTimezone: true }).notNull().defaultNow()
  },
  t => [index().on(t.authorId)]
)

export const steps = pgTable(
  'steps',
  {
    id: uuid().primaryKey().defaultRandom(),
    questId: uuid()
      .notNull()
      .references(() => quests.id, { onDelete: 'cascade' }),
    position: integer().notNull(),
    type: stepType().notNull(),
    question: text().notNull(),
    imageKey: text(),
    answers: text().array().notNull(),
    fuzzy: boolean().notNull().default(true),
    timeLimitSec: integer(),
    maxAttempts: integer(),
    points: integer().notNull(),
    wrongPenalty: integer().notNull().default(0),
    hints: jsonb().$type<HintInput[]>().notNull().default([])
  },
  t => [index().on(t.questId, t.position)]
)

export const plays = pgTable(
  'plays',
  {
    id: uuid().primaryKey().defaultRandom(),
    questId: uuid()
      .notNull()
      .references(() => quests.id, { onDelete: 'cascade' }),
    playerId: uuid().notNull(),
    nickname: text(),
    status: playStatus().notNull().default(PlayStatus.InProgress),
    isRanked: boolean().notNull(),
    // The step itself, not its position, so author edits during a play never swap the player's task.
    currentStepId: uuid().references(() => steps.id, { onDelete: 'set null' }),
    stepStartedAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
    attempts: integer().notNull().default(0),
    hintsTaken: integer().notNull().default(0),
    score: integer().notNull().default(0),
    wrongAttempts: integer().notNull().default(0),
    durationSec: integer(),
    startedAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
    finishedAt: timestamp({ withTimezone: true })
  },
  t => [
    index().on(t.questId, t.playerId),
    index().on(t.currentStepId),
    // One ranked play per device and quest, even when two starts race.
    uniqueIndex('plays_ranked_player_idx')
      .on(t.questId, t.playerId)
      .where(sql`${t.isRanked}`),
    index().on(t.startedAt),
    index('plays_leaderboard_idx')
      .on(t.questId, t.score.desc().nullsFirst(), t.durationSec, t.id)
      .where(sql`${t.status} = 'completed' AND ${t.isRanked}`)
  ]
)

export const playSteps = pgTable(
  'play_steps',
  {
    playId: uuid()
      .notNull()
      .references(() => plays.id, { onDelete: 'cascade' }),
    stepId: uuid()
      .notNull()
      .references(() => steps.id, { onDelete: 'cascade' }),
    outcome: stepOutcome().notNull(),
    wrongAttempts: integer().notNull(),
    hintsUsed: integer().notNull().default(0),
    points: integer().notNull(),
    durationSec: integer().notNull(),
    completedAt: createdAt()
  },
  t => [primaryKey({ columns: [t.playId, t.stepId] }), index().on(t.stepId)]
)

export const questsRelations = relations(quests, ({ many }) => ({ steps: many(steps) }))
export const stepsRelations = relations(steps, ({ one }) => ({
  quest: one(quests, { fields: [steps.questId], references: [quests.id] })
}))
