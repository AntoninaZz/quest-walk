import { sql } from 'drizzle-orm'
import type { AdminUserDto } from '@quest/shared'
import type { Db, SqlRow } from '../../../db/client.ts'

const PAGE_SIZE = 50

interface Row extends Omit<AdminUserDto, 'createdAt'> {
  createdAt: Date | string
}

function escapeLike(value: string): string {
  return value.replace(/[\\%_]/g, char => `\\${char}`)
}

export default async function searchUsers(db: Db, search: string | undefined): Promise<AdminUserDto[]> {
  const filter = search
    ? sql`WHERE u.email ILIKE ${`%${escapeLike(search)}%`} OR u.name ILIKE ${`%${escapeLike(search)}%`}`
    : sql``
  const rows = await db.execute<SqlRow<Row>>(sql`
    WITH page AS MATERIALIZED (
      SELECT u.id, u.email, u.name, u.role, u.created_at FROM users u ${filter}
      ORDER BY u.created_at DESC
      LIMIT ${PAGE_SIZE}
    ),
    quest_counts AS (
      SELECT author_id, count(*)::int AS total FROM quests WHERE author_id IN (SELECT id FROM page) GROUP BY author_id
    )
    SELECT p.id, p.email, p.name, p.role, p.created_at AS "createdAt", COALESCE(qc.total, 0) AS "questCount"
    FROM page p LEFT JOIN quest_counts qc ON qc.author_id = p.id
    ORDER BY p.created_at DESC
  `)
  return rows.map(row => ({ ...row, createdAt: new Date(row.createdAt).toISOString() }))
}
