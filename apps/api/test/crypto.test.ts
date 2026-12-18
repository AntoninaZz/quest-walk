import { describe, expect, it } from 'vitest'
import { hashPassword, randomToken, sha256, verifyPassword } from '../src/lib/crypto.ts'

describe('password hashing', () => {
  it('verifies the right password and rejects a wrong one', async () => {
    const hash = await hashPassword('correct horse')
    expect(hash.startsWith('pbkdf2-sha256$50000$')).toBe(true)
    await expect(verifyPassword('correct horse', hash)).resolves.toBe(true)
    await expect(verifyPassword('correct hors', hash)).resolves.toBe(false)
  })

  it('salts every hash', async () => {
    expect(await hashPassword('same')).not.toBe(await hashPassword('same'))
  })

  it('still verifies hashes created with an earlier iteration count', async () => {
    const legacyHash = 'pbkdf2-sha256$100000$WZZ4Ycx9z32dlQGMpIudJA$FPt6w26V6k1iVtk2BMKwFdquiJfg1D1cWumMWxlxJBw'
    await expect(verifyPassword('demo12345', legacyHash)).resolves.toBe(true)
    await expect(verifyPassword('demo1234', legacyHash)).resolves.toBe(false)
  })

  it('rejects malformed stored hashes', async () => {
    await expect(verifyPassword('x', 'plain-text')).resolves.toBe(false)
  })
})

describe('tokens', () => {
  it('are url-safe and unique', () => {
    const token = randomToken()
    expect(token).toMatch(/^[\w-]{43}$/)
    expect(randomToken()).not.toBe(token)
  })

  it('hashes deterministically', async () => {
    expect(await sha256('abc')).toBe(await sha256('abc'))
    expect(await sha256('abc')).not.toBe(await sha256('abd'))
  })
})
