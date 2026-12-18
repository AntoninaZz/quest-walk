import { Hono } from 'hono'
import { bodyLimit } from 'hono/body-limit'
import {
  createQuestSchema,
  ErrorCode,
  LIMITS,
  reorderStepsSchema,
  stepSchema,
  updateQuestSchema,
  type CreatedDto,
  type QuestSummaryDto,
  type SavedStepDto,
  type StepImageDto,
  type UpdatedQuestDto
} from '@quest/shared'
import type { AppEnv } from '../../env.ts'
import { randomToken } from '../../lib/crypto.ts'
import { AppError, notFound } from '../../lib/errors.ts'
import { detectImageType, imageExtension } from '../../lib/image.ts'
import { questParamSchema, stepParamSchema } from '../../lib/params.ts'
import { createStorage, publicImageUrl } from '../../lib/storage.ts'
import { validate } from '../../lib/validate.ts'
import { rateLimit } from '../../middleware/rateLimit.ts'
import { requireUser } from '../../middleware/session.ts'
import getSettings from '../admin/queries/getSettings.ts'
import { toQuestDto } from './mappers.ts'
import deleteQuest from './queries/deleteQuest.ts'
import deleteStep from './queries/deleteStep.ts'
import getAuthorQuest from './queries/getAuthorQuest.ts'
import getLeaderboard from './queries/getLeaderboard.ts'
import getQuestStats from './queries/getQuestStats.ts'
import insertQuestWithinLimit from './queries/insertQuestWithinLimit.ts'
import insertStep from './queries/insertStep.ts'
import isQuestAuthor from './queries/isQuestAuthor.ts'
import listAuthorQuests from './queries/listAuthorQuests.ts'
import lockAuthorQuest from './queries/lockAuthorQuest.ts'
import reorderSteps from './queries/reorderSteps.ts'
import setStepImage from './queries/setStepImage.ts'
import updateQuest from './queries/updateQuest.ts'
import updateStep from './queries/updateStep.ts'

const SLUG_BYTES = 8

const imageBodyLimit = bodyLimit({
  maxSize: LIMITS.imageMaxBytes,
  onError: () => {
    throw new AppError(ErrorCode.ImageInvalid, 413)
  }
})

export const questRoutes = new Hono<AppEnv>()
  .get('/', async c => {
    const user = requireUser(c)
    return c.json<QuestSummaryDto[]>(await listAuthorQuests(c.var.db, user.id))
  })

  .post('/', rateLimit('WRITE_LIMITER'), validate('json', createQuestSchema), async c => {
    const user = requireUser(c)
    const { maxQuestsPerUser } = await getSettings(c.var.db)
    const newQuest = { authorId: user.id, slug: randomToken(SLUG_BYTES), title: c.req.valid('json').title }
    const quest = await c.var.db.transaction(tx => insertQuestWithinLimit(tx, newQuest, maxQuestsPerUser))
    if (!quest) throw new AppError(ErrorCode.QuestLimitReached, 409)
    return c.json<CreatedDto>(quest, 201)
  })

  .get('/:questId', validate('param', questParamSchema), async c => {
    const user = requireUser(c)
    const quest = await getAuthorQuest(c.var.db, c.req.valid('param').questId, user.id)
    if (!quest) throw notFound()
    return c.json(toQuestDto(c.env, quest))
  })

  .put('/:questId', validate('param', questParamSchema), validate('json', updateQuestSchema), async c => {
    const user = requireUser(c)
    const quest = await updateQuest(c.var.db, c.req.valid('param').questId, user.id, c.req.valid('json'))
    if (!quest) throw notFound()
    return c.json<UpdatedQuestDto>(quest)
  })

  .delete('/:questId', validate('param', questParamSchema), async c => {
    const user = requireUser(c)
    const { questId } = c.req.valid('param')
    const imageKeys = await c.var.db.transaction(tx => deleteQuest(tx, questId, user.id))
    c.executionCtx.waitUntil(createStorage(c.env).remove(imageKeys))
    return c.body(null, 204)
  })

  .post('/:questId/steps', validate('param', questParamSchema), validate('json', stepSchema), async c => {
    const user = requireUser(c)
    const { questId } = c.req.valid('param')
    const step = await c.var.db.transaction(async tx => {
      await lockAuthorQuest(tx, questId, user.id)
      return insertStep(tx, questId, c.req.valid('json'))
    })
    return c.json<SavedStepDto>(step, 201)
  })

  .put('/:questId/step-order', validate('param', questParamSchema), validate('json', reorderStepsSchema), async c => {
    const user = requireUser(c)
    const { questId } = c.req.valid('param')
    await c.var.db.transaction(async tx => {
      await lockAuthorQuest(tx, questId, user.id)
      await reorderSteps(tx, questId, c.req.valid('json').stepIds)
    })
    return c.body(null, 204)
  })

  .put('/:questId/steps/:stepId', validate('param', stepParamSchema), validate('json', stepSchema), async c => {
    const user = requireUser(c)
    const { questId, stepId } = c.req.valid('param')
    const step = await c.var.db.transaction(async tx => {
      await lockAuthorQuest(tx, questId, user.id)
      return updateStep(tx, questId, stepId, c.req.valid('json'))
    })
    return c.json<SavedStepDto>(step)
  })

  .delete('/:questId/steps/:stepId', validate('param', stepParamSchema), async c => {
    const user = requireUser(c)
    const { questId, stepId } = c.req.valid('param')
    const imageKey = await c.var.db.transaction(async tx => {
      await lockAuthorQuest(tx, questId, user.id)
      return deleteStep(tx, questId, stepId)
    })
    if (imageKey) c.executionCtx.waitUntil(createStorage(c.env).remove([imageKey]))
    return c.body(null, 204)
  })

  .put(
    '/:questId/steps/:stepId/image',
    rateLimit('WRITE_LIMITER'),
    imageBodyLimit,
    validate('param', stepParamSchema),
    async c => {
      const user = requireUser(c)
      const { questId, stepId } = c.req.valid('param')
      if (!(await isQuestAuthor(c.var.db, questId, user.id))) throw notFound()

      const body = await c.req.arrayBuffer()
      const contentType = detectImageType(body)
      if (!contentType) throw new AppError(ErrorCode.ImageInvalid, 415)

      const storage = createStorage(c.env)
      const key = `quests/${questId}/${crypto.randomUUID()}.${imageExtension(contentType)}`
      await storage.put(key, body, contentType)

      try {
        const previousKey = await c.var.db.transaction(async tx => {
          await lockAuthorQuest(tx, questId, user.id)
          return setStepImage(tx, questId, stepId, key)
        })
        if (previousKey) c.executionCtx.waitUntil(storage.remove([previousKey]))
      } catch (error) {
        c.executionCtx.waitUntil(storage.remove([key]))
        throw error
      }
      return c.json<StepImageDto>({ imageUrl: publicImageUrl(c.env, key) })
    }
  )

  .delete('/:questId/steps/:stepId/image', validate('param', stepParamSchema), async c => {
    const user = requireUser(c)
    const { questId, stepId } = c.req.valid('param')
    const previousKey = await c.var.db.transaction(async tx => {
      await lockAuthorQuest(tx, questId, user.id)
      return setStepImage(tx, questId, stepId, null)
    })
    if (previousKey) c.executionCtx.waitUntil(createStorage(c.env).remove([previousKey]))
    return c.body(null, 204)
  })

  .get('/:questId/leaderboard', validate('param', questParamSchema), async c => {
    const user = requireUser(c)
    const { questId } = c.req.valid('param')
    if (!(await isQuestAuthor(c.var.db, questId, user.id))) throw notFound()
    return c.json(await getLeaderboard(c.var.db, questId))
  })

  .get('/:questId/stats', validate('param', questParamSchema), async c => {
    const user = requireUser(c)
    const { questId } = c.req.valid('param')
    if (!(await isQuestAuthor(c.var.db, questId, user.id))) throw notFound()
    return c.json(await getQuestStats(c.var.db, questId))
  })
