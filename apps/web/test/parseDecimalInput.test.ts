import { describe, expect, it } from 'vitest'
import parseDecimalInput from '../src/utils/parseDecimalInput.ts'

describe('parseDecimalInput', () => {
  it('accepts a dot or a comma regardless of locale', () => {
    expect(parseDecimalInput('2.5')).toEqual({ text: '2.5', value: 2.5 })
    expect(parseDecimalInput('0,5')).toEqual({ text: '0,5', value: 0.5 })
  })

  it('keeps an unfinished number as typed', () => {
    expect(parseDecimalInput('2.')).toEqual({ text: '2.', value: 2 })
    expect(parseDecimalInput(',')).toEqual({ text: ',', value: null })
    expect(parseDecimalInput('')).toEqual({ text: '', value: null })
  })

  it('drops letters, signs and extra separators', () => {
    expect(parseDecimalInput('-1a.2.3')).toEqual({ text: '1.23', value: 1.23 })
    expect(parseDecimalInput('1,5.')).toEqual({ text: '1,5', value: 1.5 })
  })
})
