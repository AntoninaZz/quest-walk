import { z } from 'zod'
import { normalizeAnswer } from './answer.ts'
import { LIMITS, QuestColor, StepType } from './constants.ts'
import { isPasswordSimilarToEmail, PASSWORD_RULES } from './password.ts'

// The CSP and Workers forbid eval; must run before any schema is built.
z.config({ jitless: true })

// Custom messages are i18n keys; the client translates them, other zod messages are localized by `z.config`.
const requiredText = (max: number) => z.string().trim().min(1, 'validation.required').max(max)
// Mobile autofill often appends a space; addresses are compared case-insensitively.
const email = () => z.string().trim().toLowerCase().pipe(z.email('validation.email').max(LIMITS.emailMax))
const optionalText = (max: number) => z.string().trim().max(max)

// One strength policy for every place a password is set (sign-up and password change), client and server.
export const passwordSchema = PASSWORD_RULES.reduce(
  (schema, rule) => schema.refine(rule.test, `validation.${rule.key}`),
  z.string().max(LIMITS.passwordMax)
)

const registerFields = {
  email: email(),
  password: passwordSchema,
  name: requiredText(LIMITS.nameMax)
}
const passwordConfirmation = z.string()

const notSimilarToEmail = (input: { email: string; password: string }) =>
  !isPasswordSimilarToEmail(input.password, input.email)
const passwordsMatch = (input: { password?: string; newPassword?: string; confirmPassword: string }) =>
  (input.newPassword ?? input.password) === input.confirmPassword

export const registerSchema = z
  .object(registerFields)
  .refine(notSimilarToEmail, { path: ['password'], message: 'validation.passwordEmail' })

// The sign-up form also asks to repeat the password; the API doesn't need it.
export const registerFormSchema = z
  .object({ ...registerFields, confirmPassword: passwordConfirmation })
  .refine(notSimilarToEmail, { path: ['password'], message: 'validation.passwordEmail' })
  .refine(passwordsMatch, { path: ['confirmPassword'], message: 'validation.passwordMismatch' })

const changePasswordFields = {
  currentPassword: z.string().min(1, 'validation.required').max(LIMITS.passwordMax),
  newPassword: passwordSchema
}
const differsFromCurrent = (input: { currentPassword: string; newPassword: string }) =>
  input.newPassword !== input.currentPassword

export const changePasswordSchema = z
  .object(changePasswordFields)
  .refine(differsFromCurrent, { path: ['newPassword'], message: 'validation.passwordSame' })

export const changePasswordFormSchema = z
  .object({ ...changePasswordFields, confirmPassword: passwordConfirmation })
  .refine(differsFromCurrent, { path: ['newPassword'], message: 'validation.passwordSame' })
  .refine(passwordsMatch, { path: ['confirmPassword'], message: 'validation.passwordMismatch' })

export const loginSchema = z.object({
  email: email(),
  password: z.string().min(1, 'validation.required').max(LIMITS.passwordMax)
})

export const updateProfileSchema = z.object({
  name: requiredText(LIMITS.nameMax)
})

export const createQuestSchema = z.object({
  title: requiredText(LIMITS.titleMax)
})

export const updateQuestSchema = z.object({
  title: requiredText(LIMITS.titleMax),
  description: optionalText(LIMITS.descriptionMax),
  introText: optionalText(LIMITS.textMax),
  outroText: optionalText(LIMITS.textMax),
  isPublished: z.boolean(),
  showStats: z.boolean(),
  showTop3: z.boolean(),
  color: z.enum(QuestColor)
})

export const hintSchema = z.object({
  text: requiredText(LIMITS.hintMax),
  unlockAfterSec: z.int().min(0).max(LIMITS.timeLimitMaxSec)
})

// Answers are compared by letters and digits only, so one made of emoji or punctuation could never match.
const acceptedAnswer = requiredText(LIMITS.answerMax).refine(
  answer => normalizeAnswer(answer) !== '',
  'validation.answerUnmatchable'
)

export const stepSchema = z
  .object({
    type: z.enum(StepType),
    question: requiredText(LIMITS.textMax),
    answers: z.array(acceptedAnswer).min(1, 'validation.answersRequired').max(LIMITS.answersMax),
    fuzzy: z.boolean(),
    timeLimitSec: z.int().min(LIMITS.timeLimitMinSec).max(LIMITS.timeLimitMaxSec).nullable(),
    maxAttempts: z.int().min(1).max(LIMITS.attemptsMax).nullable(),
    points: z.int().min(0).max(LIMITS.pointsMax),
    wrongPenalty: z.int().min(0).max(LIMITS.pointsMax),
    hints: z.array(hintSchema).max(LIMITS.hintsMax)
  })
  .refine(step => step.hints.every((hint, i) => i === 0 || hint.unlockAfterSec > step.hints[i - 1]!.unlockAfterSec), {
    path: ['hints'],
    message: 'validation.hintsOrder'
  })
  .refine(step => step.timeLimitSec === null || step.hints.every(hint => hint.unlockAfterSec < step.timeLimitSec!), {
    path: ['hints'],
    message: 'validation.hintsAfterTimeLimit'
  })

export const reorderStepsSchema = z.object({
  stepIds: z.array(z.uuid()).min(1).max(LIMITS.stepsMax)
})

export const startPlaySchema = z.object({
  nickname: optionalText(LIMITS.nicknameMax).optional()
})

export const answerSchema = z.object({
  // The step the player is answering, so a double submit can't spill onto the next step.
  position: z.int().min(0).max(LIMITS.stepsMax),
  answer: requiredText(LIMITS.answerMax)
})

export const takeHintSchema = z.object({
  position: z.int().min(0).max(LIMITS.stepsMax)
})

export const settingsSchema = z.object({
  abandonedPlayRetentionDays: z.int().min(1).max(365),
  completedPlayRetentionDays: z.int().min(1).max(3650),
  maxQuestsPerUser: z.int().min(1).max(1000)
})

export const userSearchSchema = z.object({
  search: optionalText(LIMITS.emailMax).optional()
})

export type RegisterInput = z.infer<typeof registerSchema>
export type LoginInput = z.infer<typeof loginSchema>
export type UpdateProfileInput = z.infer<typeof updateProfileSchema>
export type RegisterFormInput = z.infer<typeof registerFormSchema>
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>
export type ChangePasswordFormInput = z.infer<typeof changePasswordFormSchema>
export type CreateQuestInput = z.infer<typeof createQuestSchema>
export type UpdateQuestInput = z.infer<typeof updateQuestSchema>
export type HintInput = z.infer<typeof hintSchema>
export type StepInput = z.infer<typeof stepSchema>
export type ReorderStepsInput = z.infer<typeof reorderStepsSchema>
export type StartPlayInput = z.infer<typeof startPlaySchema>
export type AnswerInput = z.infer<typeof answerSchema>
export type TakeHintInput = z.infer<typeof takeHintSchema>
export type SettingsInput = z.infer<typeof settingsSchema>
