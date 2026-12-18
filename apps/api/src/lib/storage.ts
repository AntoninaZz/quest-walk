import { AwsClient } from 'aws4fetch'
import { logger } from './logger.ts'

export type StorageEnv = Pick<
  Env,
  | 'STORAGE_ENDPOINT'
  | 'STORAGE_REGION'
  | 'STORAGE_BUCKET'
  | 'STORAGE_PUBLIC_URL'
  | 'STORAGE_ACCESS_KEY_ID'
  | 'STORAGE_SECRET_ACCESS_KEY'
>

// Any S3-compatible bucket: Supabase Storage in production, MinIO locally.
export function createStorage(env: StorageEnv) {
  const client = new AwsClient({
    accessKeyId: env.STORAGE_ACCESS_KEY_ID,
    secretAccessKey: env.STORAGE_SECRET_ACCESS_KEY,
    region: env.STORAGE_REGION,
    service: 's3'
  })
  const objectUrl = (key: string) => `${env.STORAGE_ENDPOINT}/${env.STORAGE_BUCKET}/${key}`

  return {
    async put(key: string, body: ArrayBuffer, contentType: string): Promise<void> {
      const response = await client.fetch(objectUrl(key), {
        method: 'PUT',
        body,
        headers: { 'Content-Type': contentType, 'Cache-Control': 'public, max-age=31536000, immutable' }
      })
      if (!response.ok) throw new Error(`Storage PUT ${key} failed with ${response.status}`)
    },

    async remove(keys: string[]): Promise<void> {
      const results = await Promise.allSettled(
        keys.map(async key => {
          const response = await client.fetch(objectUrl(key), { method: 'DELETE' })
          if (!response.ok && response.status !== 404)
            throw new Error(`Storage DELETE ${key} failed with ${response.status}`)
        })
      )
      results.forEach(result => {
        if (result.status === 'rejected') logger.error(result.reason, '[storage.remove]')
      })
    }
  }
}

export type Storage = ReturnType<typeof createStorage>

export function publicImageUrl(env: Pick<Env, 'STORAGE_PUBLIC_URL'>, key: string | null): string | null {
  return key ? `${env.STORAGE_PUBLIC_URL}/${key}` : null
}
