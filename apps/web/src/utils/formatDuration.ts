import { Duration } from 'luxon'

const SECONDS_PER_HOUR = 3600

export default function formatDuration(totalSeconds: number): string {
  const duration = Duration.fromObject({ seconds: Math.max(0, Math.round(totalSeconds)) })
  return duration.toFormat(totalSeconds >= SECONDS_PER_HOUR ? 'h:mm:ss' : 'm:ss')
}
