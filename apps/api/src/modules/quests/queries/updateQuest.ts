import { and, eq, sql } from 'drizzle-orm'
import type { UpdateQuestInput } from '@quest/shared'
import type { Db } from '../../../db/client.ts'
import { quests } from '../../../db/schema.ts'

export default async function updateQuest(db: Db, questId: string, authorId: string, input: UpdateQuestInput) {
  const [quest] = await db
    .update(quests)
    .set({ ...input, updatedAt: sql`now()` })
    .where(and(eq(quests.id, questId), eq(quests.authorId, authorId)))
    .returning({ id: quests.id, isPublished: quests.isPublished })
  return quest ?? null
}
