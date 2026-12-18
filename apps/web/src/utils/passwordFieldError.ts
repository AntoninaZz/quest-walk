import { PASSWORD_RULES } from '@quest/shared'
import type { FieldState } from '@/types/components/FieldError'

const CHECKLIST_MESSAGES = new Set(
  PASSWORD_RULES.filter(rule => rule.isChecklist).map(rule => `validation.${rule.key}`)
)

// The checklist already shows unmet composition rules, so only the remaining errors get a message.
export default function passwordFieldError(state: FieldState | undefined): FieldState | undefined {
  const message = state?.errors?.find(error => error.message && !CHECKLIST_MESSAGES.has(error.message))?.message
  return message ? { invalid: true, error: { message } } : undefined
}
