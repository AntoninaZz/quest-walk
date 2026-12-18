import { computed, onUnmounted, shallowRef, watch, type Ref } from 'vue'
import { DateTime } from 'luxon'
import type { PlayStateDto } from '@quest/shared'

const TICK_MS = 1000

// Elapsed time is measured on the server's clock: the client only tracks its offset from `serverNow`.
export default function useStepClock(state: Ref<PlayStateDto | undefined>) {
  const now = shallowRef(DateTime.now())
  const offsetMs = shallowRef(0)

  const step = computed(() => state.value?.step ?? null)
  const elapsedSec = computed(() => {
    if (!step.value) return 0
    const serverNow = now.value.plus({ milliseconds: offsetMs.value })
    return Math.max(0, serverNow.diff(DateTime.fromISO(step.value.startedAt), 'seconds').seconds)
  })
  const timeLeftSec = computed(() => {
    const limit = step.value?.timeLimitSec
    return limit == null ? null : Math.max(0, limit - elapsedSec.value)
  })
  const nextHintInSec = computed(() => {
    const unlockAt = step.value?.nextHintAfterSec
    return unlockAt == null ? null : Math.max(0, unlockAt - elapsedSec.value)
  })

  const timer = setInterval(() => {
    now.value = DateTime.now()
  }, TICK_MS)

  watch(
    () => state.value?.serverNow,
    serverNow => {
      if (!serverNow) return
      now.value = DateTime.now()
      offsetMs.value = DateTime.fromISO(serverNow).diff(now.value).milliseconds
    },
    { immediate: true }
  )
  onUnmounted(() => clearInterval(timer))

  return { timeLeftSec, nextHintInSec }
}
