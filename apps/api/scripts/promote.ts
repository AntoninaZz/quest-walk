import { eq } from 'drizzle-orm'
import { UserRole } from '@quest/shared'
import { createDb } from '../src/db/client.ts'
import { users } from '../src/db/schema.ts'

const email = process.argv[2]?.toLowerCase()
if (!email) {
  console.error('Usage: pnpm db:promote <email>')
  process.exit(1)
}

const { db, close } = createDb(process.env.DATABASE_URL ?? 'postgres://quest:quest@localhost:5433/quest')

try {
  const [user] = await db
    .update(users)
    .set({ role: UserRole.Superadmin })
    .where(eq(users.email, email))
    .returning({ email: users.email })
  if (!user) {
    console.error(`No user with email ${email}; register in the app first.`)
    process.exitCode = 1
  } else {
    console.log(`${user.email} is now a superadmin`)
  }
} finally {
  await close()
}
