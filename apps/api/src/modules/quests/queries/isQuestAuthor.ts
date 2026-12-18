import { and, eq } from 'drizzle-orm'
import type { Db } from '../../../db/client.ts'
import { quests } from '../../../db/schema.ts'

export default async function isQuestAuthor(db: Db, questId: string, authorId: string): Promise<boolean> {
  const [quest] = await db
    .select({ id: quests.id })
    .from(quests)
    .where(and(eq(quests.id, questId), eq(quests.authorId, authorId)))
    .limit(1)
  return Boolean(quest)
}
