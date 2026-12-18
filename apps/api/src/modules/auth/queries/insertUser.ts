import type { Db } from '../../../db/client.ts'
import { users } from '../../../db/schema.ts'
import type { SessionUser } from '../../../env.ts'

interface NewUser {
  email: string
  name: string
  passwordHash: string
}

// Returns null when the email is already registered.
export default async function insertUser(db: Db, input: NewUser): Promise<SessionUser | null> {
  const [user] = await db
    .insert(users)
    .values(input)
    .onConflictDoNothing({ target: users.email })
    .returning({ id: users.id, email: users.email, name: users.name, role: users.role })
  return user ?? null
}
