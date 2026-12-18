import { describe, expect, it } from 'vitest'
import { detectImageType, imageExtension } from '../src/lib/image.ts'

const bytes = (...values: number[]) => new Uint8Array([...values, ...new Array(16).fill(0)]).buffer

describe('detectImageType', () => {
  it('recognizes supported formats by their signature', () => {
    const webp = bytes(0x52, 0x49, 0x46, 0x46, 0, 0, 0, 0, 0x57, 0x45, 0x42, 0x50)
    expect(detectImageType(webp)).toBe('image/webp')
    expect(detectImageType(bytes(0xff, 0xd8, 0xff, 0xe0))).toBe('image/jpeg')
    expect(detectImageType(bytes(0x89, 0x50, 0x4e, 0x47))).toBe('image/png')
  })

  it('rejects anything else, including a RIFF that is not WebP', () => {
    expect(detectImageType(bytes(0x47, 0x49, 0x46, 0x38))).toBeNull()
    expect(detectImageType(bytes(0x52, 0x49, 0x46, 0x46, 0, 0, 0, 0, 0x57, 0x41, 0x56, 0x45))).toBeNull()
    expect(detectImageType(new ArrayBuffer(0))).toBeNull()
  })

  it('maps types to file extensions', () => {
    expect(imageExtension('image/jpeg')).toBe('jpg')
  })
})
