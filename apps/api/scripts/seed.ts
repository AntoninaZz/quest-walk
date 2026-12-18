import { inArray, sql } from 'drizzle-orm'
import { PlayStatus, StepOutcome, StepType, UserRole, type StepInput } from '@quest/shared'
import { createDb } from '../src/db/client.ts'
import { plays, playSteps, quests, steps, users } from '../src/db/schema.ts'
import { hashPassword } from '../src/lib/crypto.ts'

const DEMO_PASSWORD = 'QuestDemo2026'
const AUTHOR_EMAIL = 'author@quest.local'
const ADMIN_EMAIL = 'admin@quest.local'

const walking = (question: string, answers: string[], hints: StepInput['hints'] = []): StepInput => ({
  type: StepType.Walking,
  question,
  answers,
  fuzzy: true,
  timeLimitSec: null,
  maxAttempts: null,
  points: 100,
  wrongPenalty: 10,
  hints
})

const demoSteps: StepInput[] = [
  walking(
    '🏫 Find the school right behind the clinic and walk up to its main entrance.\nWhat is forbidden there? 📝',
    ['smoking and dog walking', 'smoking and walking dogs'],
    [
      { text: 'Look for a sign next to the door.', unlockAfterSec: 180 },
      { text: 'Two things are forbidden.', unlockAfterSec: 300 }
    ]
  ),
  walking('🌲 Head to the pine park and look into the distance.\nWhich animals carry the giant ball? 📝', [
    'camels',
    'camel'
  ]),
  {
    type: StepType.Logic,
    question: 'What is 14.7 squared, rounded to a whole number? 🧮',
    answers: ['216'],
    fuzzy: false,
    timeLimitSec: 120,
    maxAttempts: 3,
    points: 150,
    wrongPenalty: 25,
    hints: [{ text: '14.7 × 14.7', unlockAfterSec: 30 }]
  },
  {
    type: StepType.Logic,
    question: 'I purr, I meow and I chase mice. Who am I? 🐾',
    answers: ['cat', 'kitten', 'кіт', 'кішка', 'кошеня'],
    fuzzy: true,
    timeLimitSec: null,
    maxAttempts: null,
    points: 100,
    wrongPenalty: 0,
    hints: []
  }
]

const demoPlayers = [
  { nickname: 'Fox', score: 640, durationSec: 1840, wrongAttempts: 1 },
  { nickname: 'Owl', score: 590, durationSec: 2010, wrongAttempts: 2 },
  { nickname: null, score: 590, durationSec: 2300, wrongAttempts: 3 },
  { nickname: 'Bear', score: 420, durationSec: 2900, wrongAttempts: 6 }
]

const databaseUrl = process.env.DATABASE_URL ?? 'postgres://quest:quest@localhost:5433/quest'
// Demo data includes a superadmin with a published password, so it must never reach a real database.
if (!['localhost', '127.0.0.1'].includes(new URL(databaseUrl).hostname)) {
  console.error('Refusing to seed a non-local database.')
  process.exit(1)
}

const { db, close } = createDb(databaseUrl)

try {
  await db.transaction(async tx => {
    await tx.delete(users).where(inArray(users.email, [AUTHOR_EMAIL, ADMIN_EMAIL]))
    const passwordHash = await hashPassword(DEMO_PASSWORD)
    const [author, admin] = await tx
      .insert(users)
      .values([
        { email: AUTHOR_EMAIL, name: 'Demo Author', passwordHash },
        { email: ADMIN_EMAIL, name: 'Super Admin', passwordHash, role: UserRole.Superadmin }
      ])
      .returning({ id: users.id })
    if (!author || !admin) throw new Error('Demo users were not created')

    const [quest] = await tx
      .insert(quests)
      .values({
        authorId: author.id,
        slug: 'demo-walk',
        title: 'Old Town Walk',
        description: 'A short walking quest with a couple of riddles on the way.',
        introText: '👟 Get ready, we are heading out on a small adventure!',
        outroText: '🎁 You made it! Check the blue mailbox for your prize.',
        isPublished: true
      })
      .returning({ id: quests.id })
    if (!quest) throw new Error('Demo quest was not created')

    const createdSteps = await tx
      .insert(steps)
      .values(demoSteps.map((step, position) => ({ ...step, questId: quest.id, position })))
      .returning({ id: steps.id })

    for (const player of demoPlayers) {
      const [play] = await tx
        .insert(plays)
        .values({
          ...player,
          questId: quest.id,
          playerId: crypto.randomUUID(),
          status: PlayStatus.Completed,
          isRanked: true,
          startedAt: sql`now() - make_interval(secs => ${player.durationSec})`,
          finishedAt: sql`now()`
        })
        .returning({ id: plays.id })
      if (!play) throw new Error('Demo play was not created')
      await tx.insert(playSteps).values(
        createdSteps.map((step, index) => ({
          playId: play.id,
          stepId: step.id,
          outcome: index === 2 && player.wrongAttempts > 3 ? StepOutcome.AttemptsExhausted : StepOutcome.Solved,
          wrongAttempts: index === 2 ? Math.min(player.wrongAttempts, 3) : 0,
          points: Math.round(player.score / createdSteps.length),
          durationSec: Math.round(player.durationSec / createdSteps.length)
        }))
      )
    }
  })
  console.log(`Seeded ${AUTHOR_EMAIL} and ${ADMIN_EMAIL} (password: ${DEMO_PASSWORD}), quest /q/demo-walk`)
} finally {
  await close()
}
