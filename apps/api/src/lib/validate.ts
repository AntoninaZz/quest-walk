import { zValidator } from '@hono/zod-validator'
import type { ValidationTargets } from 'hono'
import type { ZodType } from 'zod'
import { ErrorCode, type ApiErrorDto } from '@quest/shared'

export function validate<Target extends keyof ValidationTargets, Schema extends ZodType>(
  target: Target,
  schema: Schema
) {
  return zValidator(target, schema, (result, c) => {
    if (result.success) return undefined
    const body: ApiErrorDto = {
      error: ErrorCode.ValidationFailed,
      issues: result.error.issues.map(issue => ({ path: issue.path.join('.'), message: issue.message }))
    }
    return c.json(body, 400)
  })
}
