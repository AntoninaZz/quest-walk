import { describe, expect, it } from 'vitest'
import { isAnswerCorrect, isWithinDistance, normalizeAnswer, typoTolerance } from '../src/answer.ts'

describe('normalizeAnswer', () => {
  it('ignores case, punctuation, spaces and diacritics', () => {
    expect(normalizeAnswer('  Палити, і вигулювати собак! ')).toBe('палитиівигулюватисобак')
    expect(normalizeAnswer('@malinka.salon')).toBe('malinkasalon')
    expect(normalizeAnswer('Ёлка')).toBe('елка')
  })
})

describe('typoTolerance', () => {
  it('grows with answer length', () => {
    expect([3, 4, 8, 16].map(typoTolerance)).toEqual([0, 1, 2, 3])
  })
})

describe('isWithinDistance', () => {
  it('counts substitutions, insertions, deletions and adjacent swaps as one edit', () => {
    expect(isWithinDistance('laretti', 'laretti', 0)).toBe(true)
    expect(isWithinDistance('larett', 'laretti', 1)).toBe(true)
    expect(isWithinDistance('lraetti', 'laretti', 1)).toBe(true)
    expect(isWithinDistance('lorettu', 'laretti', 1)).toBe(false)
    expect(isWithinDistance('abc', 'abcdef', 2)).toBe(false)
  })
})

describe('isAnswerCorrect', () => {
  const answers = ['кіт', 'кішка', 'кошеня']

  it('accepts any synonym regardless of case and spacing', () => {
    expect(isAnswerCorrect(' КІШКА ', answers, true)).toBe(true)
    expect(isAnswerCorrect('кошеня', answers, false)).toBe(true)
  })

  it('accepts typos only when fuzzy matching is on and the answer is long enough', () => {
    expect(isAnswerCorrect('кошеня', ['кошеня'], true)).toBe(true)
    expect(isAnswerCorrect('кошення', ['кошеня'], true)).toBe(true)
    expect(isAnswerCorrect('кошення', ['кошеня'], false)).toBe(false)
    expect(isAnswerCorrect('кот', ['кіт'], true)).toBe(false)
  })

  it('compares numbers exactly, decimals included', () => {
    expect(isAnswerCorrect('921', ['920'], true)).toBe(false)
    expect(isAnswerCorrect(' 920 ', ['920'], true)).toBe(true)
    expect(isAnswerCorrect('21.6', ['216'], true)).toBe(false)
    expect(isAnswerCorrect('1.47', ['14.7'], true)).toBe(false)
    expect(isAnswerCorrect('14,7', ['14.7'], true)).toBe(true)
    expect(isAnswerCorrect('15 000', ['15000'], true)).toBe(true)
    expect(isAnswerCorrect('15 тисяч', ['15 тисяч'], true)).toBe(true)
  })

  it('handles multi-word answers', () => {
    expect(isAnswerCorrect('Імре Надь', ['Імре Надь'], true)).toBe(true)
    expect(isAnswerCorrect('jenk jake', ['JENK JAKE'], true)).toBe(true)
    expect(isAnswerCorrect('палити вигулювати собак', ['Палити і вигулювати собак'], true)).toBe(true)
  })

  it('rejects empty input', () => {
    expect(isAnswerCorrect(' ?! ', answers, true)).toBe(false)
  })
})
