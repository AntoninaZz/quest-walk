import { LIMITS } from './constants.ts'

export interface PasswordRule {
  // i18n key suffix: `validation.<key>`
  key: string
  // Rules shown as a live checklist; the others only surface as errors.
  isChecklist: boolean
  test: (password: string) => boolean
}

// Passwords that satisfy the composition rules but top every leaked-password list.
const COMMON_PASSWORDS = new Set([
  'password123',
  'password1234',
  'passw0rd123',
  'qwerty12345',
  'qwerty123456',
  'qwertyuiop1',
  'qwertyuiop123',
  'iloveyou123',
  'welcome123',
  'welcome1234',
  'admin12345',
  'administrator1',
  'abcdef12345',
  'abc1234567',
  'football123',
  'baseball123',
  'monkey12345',
  'letmein123',
  'sunshine123',
  'princess123',
  'dragon12345',
  'master12345',
  'superman123',
  'starwars123',
  'trustno1234',
  'changeme123',
  'asdfghjkl1',
  'zxcvbnm123',
  'пароль12345',
  'йцукенгшщз1',
  'україна2022',
  'славаукраїні1'
])

const REPEATED_CHARACTERS = /(.)\1{3}/u

export const PASSWORD_RULES: readonly PasswordRule[] = [
  { key: 'passwordLength', isChecklist: true, test: password => [...password].length >= LIMITS.passwordMin },
  { key: 'passwordLower', isChecklist: true, test: password => /\p{Ll}/u.test(password) },
  { key: 'passwordUpper', isChecklist: true, test: password => /\p{Lu}/u.test(password) },
  { key: 'passwordDigit', isChecklist: true, test: password => /\p{Nd}/u.test(password) },
  { key: 'passwordRepeat', isChecklist: false, test: password => !REPEATED_CHARACTERS.test(password) },
  { key: 'passwordCommon', isChecklist: false, test: password => !COMMON_PASSWORDS.has(password.toLowerCase()) }
]

const MIN_EMAIL_NAME_LENGTH = 3

// A password containing the account's email name is the first thing an attacker tries.
export function isPasswordSimilarToEmail(password: string, email: string): boolean {
  const emailName = email.split('@')[0]?.toLowerCase() ?? ''
  return emailName.length >= MIN_EMAIL_NAME_LENGTH && password.toLowerCase().includes(emailName)
}
