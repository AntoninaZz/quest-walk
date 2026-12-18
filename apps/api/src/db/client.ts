import postgres from 'postgres'
import { drizzle } from 'drizzle-orm/postgres-js'
import * as schema from './schema.ts'

export function createDb(connectionString: string) {
  // Hyperdrive pools connections at the edge; a small per-request client is the recommended setup.
  const client = postgres(connectionString, { max: 5, fetch_types: false })
  const db = drizzle(client, { schema, casing: 'snake_case' })
  return { db, close: () => client.end() }
}

export type Db = ReturnType<typeof createDb>['db']
export type Tx = Parameters<Parameters<Db['transaction']>[0]>[0]
export type DbOrTx = Db | Tx

// Raw `execute<T>` requires an index-signature-compatible row type; interfaces need flattening.
export type SqlRow<T> = { [K in keyof T]: T[K] }
