import { eq } from 'drizzle-orm'
import type { Db } from '../../../db/client.ts'
import { users } from '../../../db/schema.ts'
import type { SessionUser } from '../../../env.ts'
import { notFound } from '../../../lib/errors.ts'

export default async function updateUserName(db: Db, userId: string, name: string): Promise<SessionUser> {
  const [user] = await db
    .update(users)
    .set({ name })
    .where(eq(users.id, userId))
    .returning({ id: users.id, email: users.email, name: users.name, role: users.role })
  if (!user) throw notFound()
  return user
}
