import { QueryClient } from '@tanstack/vue-query'
import { ErrorCode } from '@quest/shared'
import { ApiError } from '@/api'

const STALE_TIME_MS = 30_000
const MAX_RETRIES = 2

// Client errors (4xx) are final; only network/server failures are worth retrying.
function shouldRetry(failureCount: number, error: Error): boolean {
  if (error instanceof ApiError && error.code !== ErrorCode.ServerError) return false
  return failureCount < MAX_RETRIES
}

export default new QueryClient({
  defaultOptions: {
    queries: { staleTime: STALE_TIME_MS, retry: shouldRetry, refetchOnWindowFocus: false }
  }
})
