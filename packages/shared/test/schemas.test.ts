import { describe, expect, it } from 'vitest'
import { isPasswordSimilarToEmail } from '../src/password.ts'
import {
  changePasswordFormSchema,
  loginSchema,
  passwordSchema,
  registerFormSchema,
  registerSchema,
  stepSchema
} from '../src/schemas.ts'

const messages = (password: string) => {
  const result = passwordSchema.safeParse(password)
  return result.success ? [] : result.error.issues.map(issue => issue.message)
}

describe('passwordSchema', () => {
  it('accepts a strong password, Latin or Cyrillic', () => {
    expect(messages('Trail-Mix-2026')).toEqual([])
    expect(messages('ЗеленийКіт42')).toEqual([])
  })

  it('reports every unmet rule', () => {
    expect(messages('short')).toEqual([
      'validation.passwordLength',
      'validation.passwordUpper',
      'validation.passwordDigit'
    ])
    expect(messages('ALLUPPER12345')).toEqual(['validation.passwordLower'])
  })

  it('rejects repeated characters and common passwords', () => {
    expect(messages('Aaaaa1234567')).toEqual(['validation.passwordRepeat'])
    expect(messages('Qwerty12345')).toEqual(['validation.passwordCommon'])
    expect(messages('Пароль12345')).toEqual(['validation.passwordCommon'])
  })
})

describe('isPasswordSimilarToEmail', () => {
  it('flags passwords that contain the email name', () => {
    expect(isPasswordSimilarToEmail('MyOlena2026x', 'olena@mail.com')).toBe(true)
    expect(isPasswordSimilarToEmail('Trail-Mix-2026', 'olena@mail.com')).toBe(false)
    expect(isPasswordSimilarToEmail('Ab1Ab1Ab1Ab1', 'ab@mail.com')).toBe(false)
  })
})

describe('sign-up and password change share the same policy', () => {
  it('rejects a password built from the email on sign-up', () => {
    const result = registerSchema.safeParse({ email: 'olena@mail.com', name: 'Olena', password: 'Olena2026Walk' })
    expect(result.success).toBe(false)
    expect(result.error?.issues[0]?.message).toBe('validation.passwordEmail')
  })

  it('requires the confirmation to match', () => {
    const base = { email: 'max@mail.com', name: 'Max', password: 'Trail-Mix-2026' }
    expect(registerFormSchema.safeParse({ ...base, confirmPassword: 'Trail-Mix-2026' }).success).toBe(true)
    expect(registerFormSchema.safeParse({ ...base, confirmPassword: 'Trail-Mix-2025' }).error?.issues[0]?.message).toBe(
      'validation.passwordMismatch'
    )
  })

  it('rejects reusing the current password and weak new ones', () => {
    const same = changePasswordFormSchema.safeParse({
      currentPassword: 'Trail-Mix-2026',
      newPassword: 'Trail-Mix-2026',
      confirmPassword: 'Trail-Mix-2026'
    })
    expect(same.error?.issues.map(issue => issue.message)).toEqual(['validation.passwordSame'])
    const weak = changePasswordFormSchema.safeParse({
      currentPassword: 'x',
      newPassword: 'weak',
      confirmPassword: 'weak'
    })
    expect(weak.success).toBe(false)
  })
})

describe('email', () => {
  it('trims autofill spaces and lowercases', () => {
    expect(loginSchema.parse({ email: '  Olena@Mail.COM ', password: 'x' }).email).toBe('olena@mail.com')
  })

  it('still rejects malformed addresses', () => {
    expect(loginSchema.safeParse({ email: 'olena@mail', password: 'x' }).success).toBe(false)
    expect(loginSchema.safeParse({ email: '   ', password: 'x' }).error?.issues[0]?.message).toBe('validation.email')
  })
})

describe('stepSchema answers', () => {
  const step = {
    type: 'walking',
    question: 'Q',
    fuzzy: true,
    timeLimitSec: null,
    maxAttempts: null,
    points: 100,
    wrongPenalty: 0,
    hints: []
  }

  it('rejects answers that can never be typed and matched', () => {
    const result = stepSchema.safeParse({ ...step, answers: ['🍔'] })
    expect(result.error?.issues[0]?.message).toBe('validation.answerUnmatchable')
    expect(stepSchema.safeParse({ ...step, answers: ['🍔 burger'] }).success).toBe(true)
  })
})
