import { sql } from 'drizzle-orm'
import type { Tx } from '../../../db/client.ts'

interface NewQuest {
  authorId: string
  slug: string
  title: string
}

// Returns null when the author already has `maxQuests` quests. The advisory lock serializes one author's
// concurrent creates, so parallel requests can't all pass the count check.
export default async function insertQuestWithinLimit(
  tx: Tx,
  quest: NewQuest,
  maxQuests: number
): Promise<{ id: string } | null> {
  await tx.execute(sql`SELECT pg_advisory_xact_lock(hashtext(${quest.authorId}))`)
  const [row] = await tx.execute<{ id: string }>(sql`
    INSERT INTO quests (author_id, slug, title)
    SELECT ${quest.authorId}, ${quest.slug}, ${quest.title}
    WHERE (SELECT count(*) FROM quests WHERE author_id = ${quest.authorId}) < ${maxQuests}
    RETURNING id
  `)
  return row ?? null
}
