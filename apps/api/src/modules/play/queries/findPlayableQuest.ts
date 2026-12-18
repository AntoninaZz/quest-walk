import { and, eq, or, sql } from 'drizzle-orm'
import type { Db } from '../../../db/client.ts'
import { quests, users } from '../../../db/schema.ts'

// Published quests are public; the author may also play a draft to test it. Quests without steps aren't playable.
export default async function findPlayableQuest(db: Db, slug: string, userId: string | null) {
  const visible = userId ? or(eq(quests.isPublished, true), eq(quests.authorId, userId)) : eq(quests.isPublished, true)
  const [quest] = await db
    .select({
      id: quests.id,
      slug: quests.slug,
      title: quests.title,
      description: quests.description,
      introText: quests.introText,
      authorId: quests.authorId,
      authorName: users.name,
      color: quests.color,
      // Qualified by hand so the correlated subquery can never bind to `steps.id`.
      stepCount: sql<number>`(SELECT count(*)::int FROM steps s WHERE s.quest_id = quests.id)`
    })
    .from(quests)
    .innerJoin(users, eq(users.id, quests.authorId))
    .where(and(eq(quests.slug, slug), visible))
    .limit(1)
  return quest && quest.stepCount > 0 ? quest : null
}
