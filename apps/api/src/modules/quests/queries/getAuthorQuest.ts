import { and, asc, eq } from 'drizzle-orm'
import type { Db } from '../../../db/client.ts'
import { quests, steps } from '../../../db/schema.ts'

export default async function getAuthorQuest(db: Db, questId: string, authorId: string) {
  const quest = await db.query.quests.findFirst({
    columns: { authorId: false, createdAt: false, updatedAt: false },
    where: and(eq(quests.id, questId), eq(quests.authorId, authorId)),
    with: { steps: { columns: { questId: false }, orderBy: asc(steps.position) } }
  })
  return quest ?? null
}

export type AuthorQuestRow = NonNullable<Awaited<ReturnType<typeof getAuthorQuest>>>
export type StepRow = AuthorQuestRow['steps'][number]
