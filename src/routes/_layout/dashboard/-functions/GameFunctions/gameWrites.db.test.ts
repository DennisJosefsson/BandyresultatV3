import { afterEach, beforeEach, describe, expect, test } from 'vitest'
import { sql } from 'drizzle-orm'
import { callServerFn } from '@tests/helpers/callServerFn'
import {
  createSeason,
  createSerie,
  createTeams,
  gameInput,
  playGame,
  resetDb,
} from '@tests/db/helpers'
import { isRedirect } from '@tanstack/react-router'
import { db } from '@/db'
import { updateResult } from './updateResult'
import { deleteGame } from './deleteGame'
import { bulkResults } from './bulkResults'
import { addSingleGame } from './addSingleGame'

const asAdmin = { as: 'admin' } as const

let serie: Awaited<ReturnType<typeof createSerie>>
let a: number
let b: number
let c: number

beforeEach(async () => {
  await resetDb()
  const season = await createSeason({ intYear: 2025 })
  ;[a, b, c] = await createTeams(['A', 'B', 'C'])
  serie = await createSerie({
    season,
    group: 'elitserien',
    teamIds: [a, b, c],
  })
})

const readAll = async () => ({
  games: await db.query.games.findMany({
    orderBy: (table, { asc }) => asc(table.gameId),
  }),
  teamgames: await db.query.teamgames.findMany({
    orderBy: (table, { asc }) => asc(table.teamGameId),
  }),
})

/** Checks that both teamgames rows of every game match the game. */
const expectInSync = async () => {
  const stored = await readAll()
  expect(stored.teamgames).toHaveLength(stored.games.length * 2)

  for (const game of stored.games) {
    const { gameId, seasonId, serieId, date, women, played } = game
    const [home, away] = (game.result ?? '').split('-').map(Number)
    const shared = { gameId, seasonId, serieId, date, women, played }
    const rowOf = (teamId: number) =>
      stored.teamgames.filter((row) => row.gameId === gameId && row.teamId === teamId)

    expect(rowOf(game.homeTeamId)).toMatchObject([
      {
        ...shared,
        opponentId: game.awayTeamId,
        goalsScored: home,
        goalsConceded: away,
        points: home > away ? 2 : home === away ? 1 : 0,
        homeGame: true,
      },
    ])
    expect(rowOf(game.awayTeamId)).toMatchObject([
      {
        ...shared,
        opponentId: game.homeTeamId,
        goalsScored: away,
        goalsConceded: home,
        points: away > home ? 2 : home === away ? 1 : 0,
        homeGame: false,
      },
    ])
  }

  return stored
}

/** Turns a stored game into the input for updateResult. */
const updateInput = (
  ids: Awaited<ReturnType<typeof playGame>>,
  result: string,
  overrides: Parameters<typeof gameInput>[4] = {},
) => ({ ...gameInput(serie, a, b, result, overrides), ...ids })

describe('as admin', () => {
  test('addSingleGame stores the game for both teams', async () => {
    const result = await callServerFn(
      () => addSingleGame({ data: gameInput(serie, a, b, '3-1') }),
      asAdmin,
    )

    expect(result?.status).toBe(200)
    const { games } = await expectInSync()
    expect(games).toMatchObject([{ homeTeamId: a, awayTeamId: b, result: '3-1' }])
  })

  test('bulkResults stores every game for both teams', async () => {
    const result = await callServerFn(
      () =>
        bulkResults({
          data: {
            gameObjectsArray: [
              gameInput(serie, a, b, '3-1'),
              gameInput(serie, b, a, '2-2'),
              gameInput(serie, c, a, '0-7'),
            ],
          },
        }),
      asAdmin,
    )

    expect(result?.status).toBe(200)
    const { games } = await expectInSync()
    expect(games.map((game) => game.result).sort()).toEqual(['0-7', '2-2', '3-1'])
  })

  test('updateResult changes only the given game', async () => {
    const changed = await playGame(serie, a, b, '3-1')
    await playGame(serie, b, c, '5-5')

    const result = await callServerFn(
      () =>
        updateResult({
          data: updateInput(changed, '1-2', { date: '2025-01-20' }),
        }),
      asAdmin,
    )

    expect(result?.status).toBe(200)
    const { games } = await expectInSync()
    expect(games).toMatchObject([
      { result: '1-2', homeGoal: 1, awayGoal: 2, date: '2025-01-20' },
      { result: '5-5' },
    ])
  })

  test('deleteGame removes the game for both teams', async () => {
    const { gameId } = await playGame(serie, a, b, '3-1')
    await playGame(serie, b, c, '5-5')

    await callServerFn(() => deleteGame({ data: { gameId } }), asAdmin)

    const { games } = await expectInSync()
    expect(games).toMatchObject([{ result: '5-5' }])
  })
})

describe('without admin rights', () => {
  const writes = {
    addSingleGame: () => addSingleGame({ data: gameInput(serie, a, c, '1-0') }),
    bulkResults: () =>
      bulkResults({
        data: { gameObjectsArray: [gameInput(serie, a, c, '1-0')] },
      }),
    updateResult: () =>
      updateResult({
        data: updateInput({ gameId: 1, homeTeamGameId: 1, awayTeamGameId: 2 }, '0-9'),
      }),
    deleteGame: () => deleteGame({ data: { gameId: 1 } }),
  }

  describe.each(['user', 'signedOut'] as const)('%s', (as) => {
    test.each(Object.keys(writes) as Array<keyof typeof writes>)(
      '%s redirects and writes nothing',
      async (name) => {
        await playGame(serie, a, b, '3-1')
        const before = await readAll()

        const error: unknown = await callServerFn<unknown>(writes[name], { as }).catch(
          (thrown: unknown) => thrown,
        )

        expect(isRedirect(error) && error.options.to).toBe('/unauthorized')
        expect(await readAll()).toEqual(before)
      },
    )
  })
})

describe('when a write fails halfway', () => {
  // Rejects the away team's row, which is written last.
  beforeEach(async () => {
    await db.execute(sql`
      CREATE FUNCTION reject_away_row() RETURNS trigger LANGUAGE plpgsql AS $$
      BEGIN
        RAISE EXCEPTION 'rejected by test';
      END $$`)
  })

  afterEach(async () => {
    await db.execute(sql`DROP FUNCTION reject_away_row CASCADE`)
  })

  const rejectAwayRow = (operation: 'INSERT' | 'UPDATE') =>
    db.execute(
      sql.raw(`
        CREATE TRIGGER reject_away_row BEFORE ${operation} ON teamgames
        FOR EACH ROW WHEN (NEW.home_game = false)
        EXECUTE FUNCTION reject_away_row()`),
    )

  test('bulkResults stores nothing', async () => {
    await rejectAwayRow('INSERT')

    await expect(
      callServerFn(
        () =>
          bulkResults({
            data: {
              gameObjectsArray: [gameInput(serie, a, b, '3-1')],
            },
          }),
        asAdmin,
      ),
    ).rejects.toThrow()

    expect(await readAll()).toEqual({ games: [], teamgames: [] })
  })

  // Known bug: the three rows are written without a transaction. Change
  // test.fails to test once that is fixed.
  test.fails('addSingleGame stores nothing', async () => {
    await rejectAwayRow('INSERT')

    await expect(
      callServerFn(() => addSingleGame({ data: gameInput(serie, a, b, '3-1') }), asAdmin),
    ).rejects.toThrow()

    expect(await readAll()).toEqual({ games: [], teamgames: [] })
  })

  // Known bug: the three rows are written without a transaction. Change
  // test.fails to test once that is fixed.
  test.fails('updateResult changes nothing', async () => {
    const ids = await playGame(serie, a, b, '3-1')
    const before = await readAll()
    await rejectAwayRow('UPDATE')

    await expect(
      callServerFn(() => updateResult({ data: updateInput(ids, '1-2') }), asAdmin),
    ).rejects.toThrow()

    expect(await readAll()).toEqual(before)
  })
})
