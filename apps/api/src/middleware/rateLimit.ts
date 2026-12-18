import type { Context } from 'hono'
import { createMiddleware } from 'hono/factory'
import { ErrorCode } from '@quest/shared'
import type { AppEnv } from '../env.ts'
import { AppError } from '../lib/errors.ts'

type LimiterName = 'AUTH_LIMITER' | 'ANSWER_LIMITER' | 'WRITE_LIMITER'

function clientIp(c: Context<AppEnv>): string {
  return c.req.header('cf-connecting-ip') ?? 'local'
}

// Workers Rate Limiting binding: per-location counters, good enough for brute-force throttling.
export async function assertRateLimit(c: Context<AppEnv>, limiter: LimiterName, key: string): Promise<void> {
  const { success } = await c.env[limiter].limit({ key: `${limiter}:${key}` })
  if (!success) throw new AppError(ErrorCode.RateLimited, 429)
}

// Per client IP, optionally narrowed by a request-derived scope.
export function rateLimit(limiter: LimiterName, scope: (c: Context<AppEnv>) => string = () => '') {
  return createMiddleware<AppEnv>(async (c, next) => {
    await assertRateLimit(c, limiter, `${clientIp(c)}:${scope(c)}`)
    await next()
  })
}
