import { eq, sql } from 'drizzle-orm'
import type { DbOrTx } from '../../../db/client.ts'
import { authSessions } from '../../../db/schema.ts'
import { SESSION_TTL_DAYS } from '../../../lib/cookies.ts'

export async function insertSession(db: DbOrTx, sessionHash: string, userId: string): Promise<void> {
  const [session] = await db
    .insert(authSessions)
    .values({ id: sessionHash, userId, expiresAt: sql`now() + make_interval(days => ${SESSION_TTL_DAYS})` })
    .returning({ id: authSessions.id })
  if (!session) throw new Error('Session was not created')
}

export async function deleteSession(db: DbOrTx, sessionHash: string): Promise<void> {
  await db.delete(authSessions).where(eq(authSessions.id, sessionHash))
}

export async function deleteUserSessions(db: DbOrTx, userId: string): Promise<void> {
  await db.delete(authSessions).where(eq(authSessions.userId, userId))
}
