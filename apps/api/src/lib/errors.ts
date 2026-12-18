import type { ContentfulStatusCode } from 'hono/utils/http-status'
import { ErrorCode } from '@quest/shared'

export class AppError extends Error {
  constructor(
    readonly code: ErrorCode,
    readonly status: ContentfulStatusCode
  ) {
    super(code)
  }
}

export const notFound = () => new AppError(ErrorCode.NotFound, 404)
