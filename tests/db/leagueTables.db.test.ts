import { beforeEach, describe, expect, test } from 'vitest'
import { callServerFn } from '@tests/helpers/callServerFn'
import { getTables } from '@/routes/_layout/seasons/$year/-functions/tables/getTables'
import { getGames } from '@/routes/_layout/seasons/$year/-functions/games/getGames'
import { refreshMaterializedGroupViews } from '@/routes/_layout/dashboard/-functions/GameFunctions/refreshMaterializedViews'
import {
  addStaticTable,
  createSeason,
  createSerie,
  createTeams,
  playGame,
  refreshTableViews,
  resetDb,
} from './helpers'

beforeEach(resetDb)

const YEAR = 2025

type TableOptions = {
  women?: boolean
  table?: 'all' | 'home' | 'away'
}

/** Rows as "team games won draw lost scored-conceded points". */
const readTable = async (group: string, { women = false, table = 'all' }: TableOptions = {}) => {
  const result = await callServerFn(() => getTables({ data: { group, year: YEAR, women, table } }))
  if (result?.status !== 200) return result

  return result.serie.tableArray?.map((row) =>
    [
      row.team.casualName,
      row.totalGames,
      row.totalWins,
      row.totalDraws,
      row.totalLost,
      `${row.totalGoalsScored}-${row.totalGoalsConceded}`,
      row.totalPoints,
    ].join(' '),
  )
}

/** Played games as "home result away", in alphabetical order. */
const readGames = async (group: string) => {
  const result = await callServerFn(() => getGames({ data: { group, year: YEAR, women: false } }))
  if (result?.status !== 200) return result

  return result.games.played
    .map((game) => `${game.home.casualName} ${game.result} ${game.away.casualName}`)
    .sort()
}

describe('an ordinary serie', () => {
  const playSerie = async (
    bonusPoints: (teams: Array<number>) => Record<number, number> = () => ({}),
  ) => {
    const season = await createSeason({ intYear: YEAR })
    const teamIds = await createTeams(['A', 'B', 'C', 'D'])
    const [a, b, c] = teamIds
    const serie = await createSerie({
      season,
      group: 'elitserien',
      teamIds,
      bonusPoints: bonusPoints(teamIds),
    })
    await playGame(serie, a, b, '3-1')
    await playGame(serie, b, c, '2-2')
    await playGame(serie, c, a, '4-1')
    await refreshTableViews()
    return { serie, teamIds }
  }

  test('gives 2 points for a win and 1 for a draw', async () => {
    await playSerie()

    expect(await readTable('elitserien')).toEqual([
      'C 2 1 1 0 6-3 3',
      'A 2 1 0 1 4-5 2',
      'B 2 0 1 1 3-5 1',
      'D 0 0 0 0 0-0 0',
    ])
  })

  test('splits into home and away tables', async () => {
    await playSerie()

    expect(await readTable('elitserien', { table: 'home' })).toEqual([
      'C 1 1 0 0 4-1 2',
      'A 1 1 0 0 3-1 2',
      'B 1 0 1 0 2-2 1',
      'D 0 0 0 0 0-0 0',
    ])
    expect(await readTable('elitserien', { table: 'away' })).toEqual([
      'C 1 0 1 0 2-2 1',
      'D 0 0 0 0 0-0 0',
      'B 1 0 0 1 1-3 0',
      'A 1 0 0 1 1-4 0',
    ])
  })

  test('adds bonus points to the full table', async () => {
    await playSerie(([, b]) => ({ [b]: 3 }))

    expect(await readTable('elitserien')).toEqual([
      'B 2 0 1 1 3-5 4',
      'C 2 1 1 0 6-3 3',
      'A 2 1 0 1 4-5 2',
      'D 0 0 0 0 0-0 0',
    ])
  })

  test('counts a neutral game only in the full table', async () => {
    const { serie, teamIds } = await playSerie()
    const [a, , , d] = teamIds
    await playGame(serie, d, a, '5-0', { neutral: true })
    await refreshTableViews()

    expect(await readTable('elitserien')).toContain('D 1 1 0 0 5-0 2')
    expect(await readTable('elitserien', { table: 'home' })).toContain('D 0 0 0 0 0-0 0')
  })

  test('sorts by points, goal difference and goals scored', async () => {
    const season = await createSeason({ intYear: YEAR })
    const teamIds = await createTeams(['A', 'B', 'C', 'D', 'E', 'F'])
    const [a, b, c, d, e, f] = teamIds
    const serie = await createSerie({
      season,
      group: 'elitserien',
      teamIds,
    })
    await playGame(serie, c, d, '3-2')
    await playGame(serie, a, b, '5-4')
    await playGame(serie, e, f, '4-1')
    await refreshTableViews()

    expect(await readTable('elitserien')).toEqual([
      'E 1 1 0 0 4-1 2',
      'A 1 1 0 0 5-4 2',
      'C 1 1 0 0 3-2 2',
      'B 1 0 0 1 4-5 0',
      'D 1 0 0 1 2-3 0',
      'F 1 0 0 1 1-4 0',
    ])
  })
})

describe('a child serie', () => {
  // A1 and A2 go on from serie A, B1 and B2 from serie B. A3 does not.
  const playSeries = async (allParentGames: boolean) => {
    const season = await createSeason({ intYear: YEAR })
    const [a1, a2, a3, b1, b2] = await createTeams(['A1', 'A2', 'A3', 'B1', 'B2'])
    const serieA = await createSerie({
      season,
      group: 'A',
      teamIds: [a1, a2, a3],
    })
    const serieB = await createSerie({
      season,
      group: 'B',
      teamIds: [b1, b2],
    })
    const child = await createSerie({
      season,
      group: 'elitserien',
      teamIds: [a1, a2, b1, b2],
      parents: [serieA, serieB],
      allParentGames,
    })
    await playGame(serieA, a1, a2, '2-0')
    await playGame(serieA, a1, a3, '1-5')
    await playGame(serieB, b1, b2, '3-3')
    await playGame(child, a1, b1, '4-2')
    await refreshTableViews()
  }

  test('counts every parent game with allParentGames', async () => {
    await playSeries(true)

    expect(await readTable('elitserien')).toEqual([
      'A1 3 2 0 1 7-7 4',
      'B2 1 0 1 0 3-3 1',
      'B1 2 0 1 1 5-7 1',
      'A2 1 0 0 1 0-2 0',
    ])
  })

  test('otherwise skips parent games against teams left behind', async () => {
    await playSeries(false)

    expect(await readTable('elitserien')).toEqual([
      'A1 2 2 0 0 6-2 4',
      'B2 1 0 1 0 3-3 1',
      'B1 2 0 1 1 5-7 1',
      'A2 1 0 0 1 0-2 0',
    ])
  })

  test.each([true, false])(
    'lists only its own games (allParentGames %s)',
    async (allParentGames) => {
      await playSeries(allParentGames)

      expect(await readGames('elitserien')).toEqual(['A1 4-2 B1'])
    },
  )

  test('does not change the parent', async () => {
    await playSeries(true)

    expect(await readTable('A')).toEqual([
      'A3 1 1 0 0 5-1 2',
      'A1 2 1 0 1 3-5 2',
      'A2 1 0 0 1 0-2 0',
    ])
  })
})

describe('mix games', () => {
  beforeEach(async () => {
    const season = await createSeason({ intYear: YEAR })
    const [n1, n2, s1, s2] = await createTeams(['N1', 'N2', 'S1', 'S2'])
    const mix = await createSerie({
      season,
      group: 'mix',
      teamIds: [n1, n2, s1, s2],
    })
    const child = {
      season,
      parents: [mix],
      hasMix: true,
      allParentGames: true,
    }
    const north = await createSerie({
      ...child,
      group: 'norr',
      teamIds: [n1, n2],
    })
    const south = await createSerie({
      ...child,
      group: 'syd',
      teamIds: [s1, s2],
    })
    await playGame(north, n1, n2, '3-0')
    await playGame(south, s1, s2, '5-1')
    await playGame(mix, n1, s1, '2-2')
    await playGame(mix, s2, n2, '1-4')
    await refreshTableViews()
  })

  test('count in the tables of both series', async () => {
    expect(await readTable('norr')).toEqual(['N1 2 1 1 0 5-2 3', 'N2 2 1 0 1 4-4 2'])
    expect(await readTable('syd')).toEqual(['S1 2 1 1 0 7-3 3', 'S2 2 0 0 2 2-9 0'])
  })

  test('are listed in both series', async () => {
    expect(await readGames('norr')).toEqual(['N1 2-2 S1', 'N1 3-0 N2', 'S2 1-4 N2'])
    expect(await readGames('syd')).toEqual(['N1 2-2 S1', 'S1 5-1 S2', 'S2 1-4 N2'])
  })

  test('never show as a serie of their own', async () => {
    expect(await readTable('mix')).toMatchObject({ status: 404 })
    expect(await readGames('mix')).toMatchObject({ status: 404 })
  })
})

test('a static table ignores the few games that are stored', async () => {
  const season = await createSeason({ intYear: YEAR })
  const [a, b] = await createTeams(['A', 'B'])
  const serie = await createSerie({
    season,
    group: 'elitserien',
    teamIds: [a, b],
    hasStatic: true,
  })
  await addStaticTable(serie, [
    {
      teamId: a,
      won: 10,
      draw: 2,
      lost: 2,
      scoredGoals: 60,
      concededGoals: 30,
    },
    {
      teamId: b,
      won: 3,
      draw: 1,
      lost: 10,
      scoredGoals: 25,
      concededGoals: 55,
    },
  ])
  await playGame(serie, b, a, '9-0')
  await refreshTableViews()

  expect(await readTable('elitserien')).toEqual(['A 14 10 2 2 60-30 22', 'B 14 3 1 10 25-55 7'])
})

test("keeps women's and men's series apart", async () => {
  for (const women of [false, true]) {
    const season = await createSeason({ intYear: YEAR, women })
    const names = women ? ['Dam 1', 'Dam 2'] : ['Herr 1', 'Herr 2']
    const [first, second] = await createTeams(names, { women })
    const serie = await createSerie({
      season,
      group: 'elitserien',
      teamIds: [first, second],
    })
    await playGame(serie, first, second, women ? '1-0' : '2-0')
  }
  await refreshTableViews()

  expect(await readTable('elitserien', { women: false })).toEqual([
    'Herr 1 1 1 0 0 2-0 2',
    'Herr 2 1 0 0 1 0-2 0',
  ])
  expect(await readTable('elitserien', { women: true })).toEqual([
    'Dam 1 1 1 0 0 1-0 2',
    'Dam 2 1 0 0 1 0-1 0',
  ])
})

test('new results show after an admin refreshes the views', async () => {
  const season = await createSeason({ intYear: YEAR })
  const [a, b] = await createTeams(['A', 'B'])
  const serie = await createSerie({
    season,
    group: 'elitserien',
    teamIds: [a, b],
  })
  await refreshTableViews()
  await playGame(serie, a, b, '1-0')

  expect(await readTable('elitserien')).toContain('A 0 0 0 0 0-0 0')

  await callServerFn(() => refreshMaterializedGroupViews(), {
    as: 'admin',
  })

  expect(await readTable('elitserien')).toContain('A 1 1 0 0 1-0 2')
})
