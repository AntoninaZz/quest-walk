import { and, eq, gt, sql } from 'drizzle-orm'
import type { Db } from '../../../db/client.ts'
import { authSessions, users } from '../../../db/schema.ts'
import type { SessionUser } from '../../../env.ts'

export default async function findSessionUser(db: Db, sessionHash: string): Promise<SessionUser | null> {
  const [user] = await db
    .select({ id: users.id, email: users.email, name: users.name, role: users.role })
    .from(authSessions)
    .innerJoin(users, eq(users.id, authSessions.userId))
    .where(and(eq(authSessions.id, sessionHash), gt(authSessions.expiresAt, sql`now()`)))
    .limit(1)
  return user ?? null
}
