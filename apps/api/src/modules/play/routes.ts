import { Hono } from 'hono'
import { answerSchema, startPlaySchema, takeHintSchema, type CreatedDto, type PublicQuestDto } from '@quest/shared'
import type { AppEnv } from '../../env.ts'
import { notFound } from '../../lib/errors.ts'
import { playParamSchema, questPlayParamSchema, slugParamSchema } from '../../lib/params.ts'
import { validate } from '../../lib/validate.ts'
import { rateLimit } from '../../middleware/rateLimit.ts'
import { playerMiddleware } from '../../middleware/session.ts'
import findActivePlayId from './queries/findActivePlayId.ts'
import findPlayableQuest from './queries/findPlayableQuest.ts'
import insertPlay from './queries/insertPlay.ts'
import { getPlayResult, getPlayState, submitAnswer, takeHint } from './service.ts'

export const playRoutes = new Hono<AppEnv>()
  .use(playerMiddleware)

  .get('/quests/:slug', validate('param', slugParamSchema), async c => {
    const quest = await findPlayableQuest(c.var.db, c.req.valid('param').slug, c.var.user?.id ?? null)
    if (!quest) throw notFound()
    const body: PublicQuestDto = {
      slug: quest.slug,
      title: quest.title,
      description: quest.description,
      introText: quest.introText,
      authorName: quest.authorName,
      color: quest.color,
      stepCount: quest.stepCount,
      activePlayId: await findActivePlayId(c.var.db, quest.id, c.var.playerId)
    }
    return c.json(body)
  })

  .post(
    '/quests/:slug/plays',
    rateLimit('WRITE_LIMITER'),
    validate('param', slugParamSchema),
    validate('json', startPlaySchema),
    async c => {
      const userId = c.var.user?.id ?? null
      const quest = await findPlayableQuest(c.var.db, c.req.valid('param').slug, userId)
      if (!quest) throw notFound()
      const play = await insertPlay(c.var.db, {
        questId: quest.id,
        playerId: c.var.playerId,
        nickname: c.req.valid('json').nickname || null,
        isAuthor: quest.authorId === userId
      })
      return c.json<CreatedDto>(play, 201)
    }
  )

  .get('/plays/:playId', validate('param', playParamSchema), async c => {
    const { playId } = c.req.valid('param')
    return c.json(await getPlayState(c.var.db, c.env, playId, c.var.playerId))
  })

  // Limited per IP and quest, not per play: starting fresh plays must not reset the guess budget.
  .post(
    '/quests/:slug/plays/:playId/answers',
    rateLimit('ANSWER_LIMITER', c => c.req.param('slug') ?? ''),
    validate('param', questPlayParamSchema),
    validate('json', answerSchema),
    async c => {
      const { slug, playId } = c.req.valid('param')
      return c.json(
        await submitAnswer(c.var.db, c.env, { slug, playId, playerId: c.var.playerId }, c.req.valid('json'))
      )
    }
  )

  .post(
    '/plays/:playId/hints',
    rateLimit('WRITE_LIMITER'),
    validate('param', playParamSchema),
    validate('json', takeHintSchema),
    async c => {
      const { playId } = c.req.valid('param')
      return c.json(await takeHint(c.var.db, c.env, playId, c.var.playerId, c.req.valid('json').position))
    }
  )

  .get('/plays/:playId/result', validate('param', playParamSchema), async c => {
    const { playId } = c.req.valid('param')
    return c.json(await getPlayResult(c.var.db, playId, c.var.playerId))
  })
