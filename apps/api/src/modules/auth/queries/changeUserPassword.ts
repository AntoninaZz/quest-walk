import { and, eq, ne } from 'drizzle-orm'
import type { Db } from '../../../db/client.ts'
import { authSessions, users } from '../../../db/schema.ts'
import { notFound } from '../../../lib/errors.ts'

// The current session survives; every other device is signed out, since a change often follows a suspected leak.
export default async function changeUserPassword(
  db: Db,
  userId: string,
  passwordHash: string,
  currentSessionHash: string
): Promise<void> {
  await db.transaction(async tx => {
    const [user] = await tx.update(users).set({ passwordHash }).where(eq(users.id, userId)).returning({ id: users.id })
    if (!user) throw notFound()
    await tx.delete(authSessions).where(and(eq(authSessions.userId, userId), ne(authSessions.id, currentSessionHash)))
  })
}
