import { beforeEach, describe, expect, test } from 'vitest'
import { eq } from 'drizzle-orm'
import { callServerFn } from '@tests/helpers/callServerFn'
import {
  createSeason,
  createSerie,
  createTeams,
  gameInput,
  playGame,
  resetDb,
} from '@tests/db/helpers'
import { teamgames } from '@/db/schema'
import { db } from '@/db'
import { updateResult } from './updateResult'
import { updateGameArrayResult } from './updateGameArrayResult'
import { deleteGame } from './deleteGame'
import { bulkResults } from './bulkResults'
import { addSingleGame } from './addSingleGame'

// The unofficial champion keeps the title until it loses a game. The row of
// the game where a team takes the title is marked with currInoffChamp.

const asAdmin = { as: 'admin' } as const

const BEFORE_TITLE = '2025-01-05'
const TITLE_DATE = '2025-01-10'
const LATER = '2025-01-20'

let serie: Awaited<ReturnType<typeof createSerie>>
let holder: number
let b: number
let c: number

type Overrides = { date?: string; otResult?: string; extraTime?: boolean; penalties?: boolean }
type Ids = Awaited<ReturnType<typeof playGame>>

/** The titles in date order, as "date team". */
const readTitles = async () => {
  const rows = await db.query.teamgames.findMany({
    where: (table, { eq: equal }) => equal(table.currInoffChamp, true),
    orderBy: (table, { asc }) => [asc(table.date), asc(table.teamGameId)],
  })
  const names = new Map([
    [holder, 'Holder'],
    [b, 'B'],
    [c, 'C'],
  ])
  return rows.map((row) => `${row.date} ${names.get(row.teamId) ?? row.teamId}`)
}

const FIRST_TITLE = `${TITLE_DATE} Holder`

const giveTitle = async (teamGameId: number) => {
  await db
    .update(teamgames)
    .set({ currInoffChamp: true })
    .where(eq(teamgames.teamGameId, teamGameId))
}

beforeEach(async () => {
  await resetDb()
  const season = await createSeason({ intYear: 2025 })
  ;[holder, b, c] = await createTeams(['Holder', 'B', 'C'])
  serie = await createSerie({ season, group: 'elitserien', teamIds: [holder, b, c] })

  const titleGame = await playGame(serie, holder, c, '5-1', { date: TITLE_DATE })
  await giveTitle(titleGame.homeTeamGameId)
})

const correct = {
  updateResult: (ids: Ids, input: ReturnType<typeof gameInput>) =>
    callServerFn<unknown>(() => updateResult({ data: { ...input, ...ids } }), asAdmin),
  updateGameArrayResult: (ids: Ids, input: ReturnType<typeof gameInput>) =>
    callServerFn<unknown>(
      () => updateGameArrayResult({ data: { gameArray: [{ ...input, ...ids }] } }),
      asAdmin,
    ),
}
const correctFunctions = ['updateResult', 'updateGameArrayResult'] as const

/** Every way to enter the result of one game. */
const enter = {
  addSingleGame: (...args: Parameters<typeof gameInput>) =>
    callServerFn<unknown>(() => addSingleGame({ data: gameInput(...args) }), asAdmin),
  updateResult: async (...args: Parameters<typeof gameInput>) => {
    const [target, home, away, , overrides] = args
    const ids = await playGame(target, home, away, '0-0', overrides)
    await correct.updateResult(ids, gameInput(...args))
  },
  updateGameArrayResult: async (...args: Parameters<typeof gameInput>) => {
    const [target, home, away, , overrides] = args
    const ids = await playGame(target, home, away, '0-0', overrides)
    await correct.updateGameArrayResult(ids, gameInput(...args))
  },
}

describe.each(['addSingleGame', 'updateResult', 'updateGameArrayResult'] as const)('%s', (name) => {
  const later = (overrides: Overrides = {}) => ({ date: LATER, ...overrides })

  test.each<[string, string, Overrides]>([
    ['a loss', '1-3', {}],
    ['an overtime loss', '3-3', { otResult: '3-4', extraTime: true }],
    ['a penalty loss', '3-3', { otResult: '3-4', penalties: true }],
  ])('moves the title after %s, at home and away', async (_, result, overrides) => {
    await enter[name](serie, holder, b, result, later(overrides))
    expect(await readTitles()).toEqual([FIRST_TITLE, `${LATER} B`])

    // B is now the holder and loses away.
    const mirrored = {
      ...overrides,
      date: '2025-01-25',
      otResult: overrides.otResult ? '4-3' : '',
    }
    await enter[name](serie, c, b, result === '1-3' ? '3-1' : result, mirrored)
    expect(await readTitles()).toEqual([FIRST_TITLE, `${LATER} B`, '2025-01-25 C'])
  })

  test.each<[string, string, Overrides]>([
    ['a win', '3-1', {}],
    ['a draw', '2-2', {}],
    ['an overtime win', '3-3', { otResult: '4-3', extraTime: true }],
  ])('keeps the title after %s', async (_, result, overrides) => {
    await enter[name](serie, holder, b, result, later(overrides))

    expect(await readTitles()).toEqual([FIRST_TITLE])
  })

  test('ignores games without the holder', async () => {
    await enter[name](serie, b, c, '3-1', later())

    expect(await readTitles()).toEqual([FIRST_TITLE])
  })

  test('ignores a win over the holder from before it took the title', async () => {
    await enter[name](serie, b, holder, '3-1', { date: BEFORE_TITLE })

    expect(await readTitles()).toEqual([FIRST_TITLE])
  })

  test("does not mix women's and men's titles", async () => {
    const season = await createSeason({ intYear: 2025, women: true })
    const womenSerie = await createSerie({ season, group: 'elitserien', teamIds: [holder, b] })

    await enter[name](womenSerie, b, holder, '3-1', later())

    expect(await readTitles()).toEqual([FIRST_TITLE])
  })
})

describe.each(correctFunctions)('correcting the title game with %s', (name) => {
  const takeTitle = async () => {
    const ids = await playGame(serie, b, holder, '3-1', { date: LATER })
    await giveTitle(ids.homeTeamGameId)
    return ids
  }

  test('keeps the title when the team still wins', async () => {
    const ids = await takeTitle()

    await correct[name](ids, gameInput(serie, b, holder, '4-1', { date: LATER }))

    expect(await readTitles()).toEqual([FIRST_TITLE, `${LATER} B`])
  })

  test.each([
    ['a draw', '3-3'],
    ['a loss', '1-3'],
  ])('gives the title back when it becomes %s', async (_, result) => {
    const ids = await takeTitle()

    await correct[name](ids, gameInput(serie, b, holder, result, { date: LATER }))

    expect(await readTitles()).toEqual([FIRST_TITLE])
  })

  test('keeps an old title that has moved on since', async () => {
    const ids = await takeTitle()
    const next = await playGame(serie, c, b, '2-0', { date: '2025-01-25' })
    await giveTitle(next.homeTeamGameId)

    await correct[name](ids, gameInput(serie, b, holder, '4-1', { date: LATER }))

    expect(await readTitles()).toEqual([FIRST_TITLE, `${LATER} B`, '2025-01-25 C'])
  })
})

test('deleting the title game gives the title back', async () => {
  const ids = await playGame(serie, b, holder, '3-1', { date: LATER })
  await giveTitle(ids.homeTeamGameId)

  await callServerFn(() => deleteGame({ data: { gameId: ids.gameId } }), asAdmin)

  expect(await readTitles()).toEqual([FIRST_TITLE])
})

test('bulkResults leaves the title alone', async () => {
  await callServerFn(
    () =>
      bulkResults({
        data: { gameObjectsArray: [gameInput(serie, b, holder, '3-1', { date: LATER })] },
      }),
    asAdmin,
  )

  expect(await readTitles()).toEqual([FIRST_TITLE])
})
