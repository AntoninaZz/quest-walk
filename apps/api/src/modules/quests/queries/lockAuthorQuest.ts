import { and, eq, sql } from 'drizzle-orm'
import type { Tx } from '../../../db/client.ts'
import { quests } from '../../../db/schema.ts'
import { notFound } from '../../../lib/errors.ts'

// Checks ownership, bumps `updated_at` and row-locks the quest, serializing concurrent step edits.
export default async function lockAuthorQuest(tx: Tx, questId: string, authorId: string): Promise<void> {
  const [quest] = await tx
    .update(quests)
    .set({ updatedAt: sql`now()` })
    .where(and(eq(quests.id, questId), eq(quests.authorId, authorId)))
    .returning({ id: quests.id })
  if (!quest) throw notFound()
}
