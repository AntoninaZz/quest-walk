const COMBINING_MARKS = /\p{M}/gu
const NON_ALPHANUMERIC = /[^\p{L}\p{N}]+/gu
const WHITESPACE = /\s+/gu
const NUMBER = /^\d+(?:\.\d+)?$/

export function normalizeAnswer(value: string): string {
  return value.normalize('NFD').replace(COMBINING_MARKS, '').toLowerCase().replace(NON_ALPHANUMERIC, '')
}

export function typoTolerance(length: number): number {
  if (length >= 16) return 3
  if (length >= 8) return 2
  if (length >= 4) return 1
  return 0
}

// Optimal string alignment distance (adjacent transposition = 1 edit), aborts once it exceeds `max`.
export function isWithinDistance(a: string, b: string, max: number): boolean {
  if (Math.abs(a.length - b.length) > max) return false

  let prevPrev: number[] = []
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j)

  for (let i = 1; i <= a.length; i += 1) {
    const current = [i]
    let rowMin = i
    for (let j = 1; j <= b.length; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1
      let value = Math.min(prev[j]! + 1, current[j - 1]! + 1, prev[j - 1]! + cost)
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        value = Math.min(value, prevPrev[j - 2]! + 1)
      }
      current.push(value)
      rowMin = Math.min(rowMin, value)
    }
    if (rowMin > max) return false
    prevPrev = prev
    prev = current
  }

  return prev[b.length]! <= max
}

// Numbers are compared exactly (no typo tolerance); spaces and a decimal comma are allowed: "15 000", "14,7".
function normalizeNumber(value: string): string | null {
  const compact = value.replace(WHITESPACE, '').replace(',', '.')
  return NUMBER.test(compact) ? compact : null
}

export function isAnswerCorrect(input: string, accepted: readonly string[], fuzzy: boolean): boolean {
  const given = normalizeAnswer(input)
  if (!given) return false

  return accepted.some(answer => {
    const expectedNumber = normalizeNumber(answer)
    if (expectedNumber !== null) return normalizeNumber(input) === expectedNumber

    const expected = normalizeAnswer(answer)
    if (given === expected) return true
    if (!fuzzy) return false
    return isWithinDistance(given, expected, typoTolerance(expected.length))
  })
}
