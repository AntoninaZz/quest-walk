import { and, eq, isNotNull } from 'drizzle-orm'
import type { Tx } from '../../../db/client.ts'
import { quests, steps } from '../../../db/schema.ts'
import lockAuthorQuest from './lockAuthorQuest.ts'

// Returns the image keys to remove from storage once the transaction commits.
export default async function deleteQuest(tx: Tx, questId: string, authorId: string): Promise<string[]> {
  await lockAuthorQuest(tx, questId, authorId)
  const images = await tx
    .select({ key: steps.imageKey })
    .from(steps)
    .where(and(eq(steps.questId, questId), isNotNull(steps.imageKey)))
  const [deleted] = await tx
    .delete(quests)
    .where(and(eq(quests.id, questId), eq(quests.authorId, authorId)))
    .returning({ id: quests.id })
  if (!deleted) throw new Error(`Quest ${questId} was locked but not deleted`)
  return images.flatMap(image => (image.key ? [image.key] : []))
}
