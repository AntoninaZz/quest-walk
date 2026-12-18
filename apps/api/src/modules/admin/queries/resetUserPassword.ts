import { eq } from 'drizzle-orm'
import type { Db } from '../../../db/client.ts'
import { users } from '../../../db/schema.ts'
import { notFound } from '../../../lib/errors.ts'
import { deleteUserSessions } from '../../auth/queries/sessions.ts'

// A reset usually answers a lost or compromised account, so existing sessions are revoked with it.
export default async function resetUserPassword(db: Db, userId: string, passwordHash: string): Promise<void> {
  await db.transaction(async tx => {
    const [user] = await tx.update(users).set({ passwordHash }).where(eq(users.id, userId)).returning({ id: users.id })
    if (!user) throw notFound()
    await deleteUserSessions(tx, userId)
  })
}
