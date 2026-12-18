import { z } from 'zod'

const slug = () => z.string().regex(/^[\w-]{6,32}$/)

export const questParamSchema = z.object({ questId: z.uuid() })
export const stepParamSchema = z.object({ questId: z.uuid(), stepId: z.uuid() })
export const playParamSchema = z.object({ playId: z.uuid() })
export const questPlayParamSchema = z.object({ slug: slug(), playId: z.uuid() })
export const slugParamSchema = z.object({ slug: slug() })
export const userParamSchema = z.object({ userId: z.uuid() })
