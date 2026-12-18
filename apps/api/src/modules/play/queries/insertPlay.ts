import { sql, type SQL } from 'drizzle-orm'
import type { Db } from '../../../db/client.ts'

interface NewPlay {
  questId: string
  playerId: string
  nickname: string | null
  isAuthor: boolean
}

function insertPlayRow(play: NewPlay, isRanked: SQL): SQL {
  return sql`
    INSERT INTO plays (quest_id, player_id, nickname, is_ranked, current_step_id)
    SELECT ${play.questId}, ${play.playerId}, ${play.nickname}, ${isRanked},
      (SELECT id FROM steps WHERE quest_id = ${play.questId} ORDER BY position LIMIT 1)
    ON CONFLICT DO NOTHING
    RETURNING id
  `
}

// Only a device's first play counts for the leaderboard: on a replay the answers are already known.
// When two first starts race, `plays_ranked_player_idx` keeps one ranked and the other retries unranked.
export default async function insertPlay(db: Db, play: NewPlay): Promise<{ id: string }> {
  const isFirstPlay = sql`NOT ${play.isAuthor} AND NOT EXISTS (
    SELECT 1 FROM plays WHERE quest_id = ${play.questId} AND player_id = ${play.playerId}
  )`
  const [row] = await db.execute<{ id: string }>(insertPlayRow(play, isFirstPlay))
  if (row) return row

  const [unranked] = await db.execute<{ id: string }>(insertPlayRow(play, sql`false`))
  if (!unranked) throw new Error('Play was not created')
  return unranked
}
