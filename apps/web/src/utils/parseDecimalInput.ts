import type { DecimalInputValue } from '@/types/components/DecimalInput'

const NON_DECIMAL_CHARS = /[^\d.,]/g
const SEPARATOR = /[.,]/
const ALL_SEPARATORS = /[.,]/g

// Keeps digits and the first "." or ","; drops everything else.
export default function parseDecimalInput(raw: string): DecimalInputValue {
  const cleaned = raw.replace(NON_DECIMAL_CHARS, '')
  const separatorAt = cleaned.search(SEPARATOR)
  const text =
    separatorAt === -1
      ? cleaned
      : cleaned.slice(0, separatorAt + 1) + cleaned.slice(separatorAt + 1).replace(ALL_SEPARATORS, '')
  const digits = text.replace(SEPARATOR, '.')
  return { text, value: digits === '' || digits === '.' ? null : Number(digits) }
}
