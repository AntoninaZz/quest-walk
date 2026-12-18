import { eq } from 'drizzle-orm'
import type { Db } from '../../../db/client.ts'
import { users } from '../../../db/schema.ts'
import { notFound } from '../../../lib/errors.ts'

export default async function findUserPasswordHash(db: Db, userId: string): Promise<string> {
  const [user] = await db.select({ passwordHash: users.passwordHash }).from(users).where(eq(users.id, userId)).limit(1)
  if (!user) throw notFound()
  return user.passwordHash
}
