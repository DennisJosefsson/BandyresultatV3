import { beforeEach, expect, test } from 'vitest'
import { sql } from 'drizzle-orm'
import { callServerFn } from '@tests/helpers/callServerFn'
import { createSeason, createSerie, createTeams, playGame, resetDb } from '@tests/db/helpers'
import { db } from '@/db'
import { getIndexGames } from './getIndexGames'

beforeEach(resetDb)

/** The date in Sweden, a number of days from today. */
const daysFromToday = async (days: number) => {
  const { rows } = await db.execute<{ date: string }>(
    sql`SELECT ((now() AT TIME ZONE 'Europe/Stockholm')::date + ${days}::int)::text AS date`,
  )
  return rows[0].date
}

const createGames = async (...days: Array<number>) => {
  const season = await createSeason({ intYear: 2027 })
  const [home, away] = await createTeams(['Hemma', 'Borta'])
  const serie = await createSerie({ season, group: 'elitserien', teamIds: [home, away] })
  for (const day of days) {
    await playGame(serie, home, away, '3-1', { date: await daysFromToday(day) })
  }
}

const getDates = async () => {
  const data = await callServerFn(() => getIndexGames())
  return data?.status === 200 ? data.games.map((game) => game.date) : data
}

test('returns the games of today and tomorrow', async () => {
  await createGames(-1, 0, 1, 2)

  expect(await getDates()).toEqual([await daysFromToday(0), await daysFromToday(1)])
  expect(await callServerFn(() => getIndexGames())).toMatchObject({
    today: await daysFromToday(0),
  })
})

test('returns the next match day when there are no games today or tomorrow', async () => {
  await createGames(-1, 4, 4, 5)

  expect(await getDates()).toEqual([await daysFromToday(4), await daysFromToday(4)])
})

test('returns 404 when no games are coming up', async () => {
  await createGames(-1)

  expect(await getDates()).toMatchObject({ status: 404 })
})
