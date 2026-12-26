import { afterEach, beforeEach, describe, expect, test } from 'vitest'
import { sql } from 'drizzle-orm'
import { callServerFn } from '@tests/helpers/callServerFn'
import {
  createSeason,
  createSerie,
  createTeams,
  refreshTableViews,
  resetDb,
} from '@tests/db/helpers'
import { isRedirect } from '@tanstack/react-router'
import { getTables } from '@/routes/_layout/seasons/$year/-functions/tables/getTables'
import { db } from '@/db'
import { getSeriesTableDataForEdit } from './getSeriesTableDataForEdit'
import { getSeriesTableData } from './getSeriesTableData'
import { editStaticTable } from './editStaticTable'
import { addStaticTable } from './addStaticTable'

const asAdmin = { as: 'admin' } as const

let serie: Awaited<ReturnType<typeof createSerie>>
let otherSerie: Awaited<ReturnType<typeof createSerie>>
let a: number
let b: number

beforeEach(async () => {
  await resetDb()
  const season = await createSeason({ intYear: 2025 })
  ;[a, b] = await createTeams(['A', 'B'])
  serie = await createSerie({ season, group: 'elitserien', teamIds: [a, b] })
  otherSerie = await createSerie({ season, group: 'AllsvNorr', teamIds: [a, b] })
})

const resultsOfA = {
  position: 1,
  games: 14,
  won: 10,
  draw: 2,
  lost: 2,
  scoredGoals: 60,
  concededGoals: 30,
  goalDifference: 30,
  points: 22,
}
const resultsOfB = {
  position: 2,
  games: 14,
  won: 3,
  draw: 1,
  lost: 10,
  scoredGoals: 25,
  concededGoals: 55,
  goalDifference: -30,
  points: 7,
}

const tableInput = ({ serieId, season } = serie) => {
  const shared = {
    serieId,
    seasonId: season.seasonId,
    women: false,
    qualification: false,
  }
  return {
    tableArray: [
      { ...shared, ...resultsOfA, teamId: a, teamName: 'A' },
      { ...shared, ...resultsOfB, teamId: b, teamName: 'B' },
    ],
  }
}

const addTable = (target = serie) =>
  callServerFn(() => addStaticTable({ data: tableInput(target) }), asAdmin)

const readAll = async () => ({
  tables: await db.query.tables.findMany({
    orderBy: (table, { asc }) => asc(table.tableId),
  }),
  hasStatic: (
    await db.query.series.findMany({
      orderBy: (table, { asc }) => asc(table.serieId),
    })
  ).map((row) => row.hasStatic),
})

/** The stored table as the edit form gets it, with one of A's wins moved to B. */
const editInput = async () => {
  const stored = await callServerFn(
    () => getSeriesTableDataForEdit({ data: { serieId: serie.serieId } }),
    asAdmin,
  )
  const rowOf = (teamId: number) => {
    const row = stored?.defaultValues.find((value) => value.teamId === teamId)
    if (!row) throw new Error(`No row for team ${teamId}`)
    return { ...row, teamName: row.teamName ?? '' }
  }
  return {
    tableArray: [
      { ...rowOf(a), won: 9, lost: 3, points: 20 },
      { ...rowOf(b), won: 4, lost: 9, points: 9 },
    ],
  }
}

const readPublicTable = async () => {
  await refreshTableViews()
  const result = await callServerFn(() =>
    getTables({ data: { group: 'elitserien', year: 2025, women: false, table: 'all' } }),
  )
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

describe('as admin', () => {
  test('addStaticTable stores the table and marks only that serie as static', async () => {
    expect(await addTable()).toEqual({ status: 200, message: 'Tabeller inlagda.' })

    const stored = await readAll()
    const shared = { serieId: serie.serieId, seasonId: serie.season.seasonId, women: false }
    expect(stored.tables).toHaveLength(2)
    expect(stored.tables).toMatchObject([
      { ...shared, ...resultsOfA, teamId: a },
      { ...shared, ...resultsOfB, teamId: b },
    ])
    expect(stored.hasStatic).toEqual([true, false])
    expect(await readPublicTable()).toEqual(['A 14 10 2 2 60-30 22', 'B 14 3 1 10 25-55 7'])
  })

  test('addStaticTable accepts what the form starts with', async () => {
    const loaded = await callServerFn(
      () => getSeriesTableData({ data: { serieId: serie.serieId } }),
      asAdmin,
    )
    // The admin fills in the positions; everything else may stay at 0.
    const tableArray = (loaded?.defaultValues ?? []).map((row, index) => ({
      ...row,
      position: index + 1,
    }))

    await callServerFn(() => addStaticTable({ data: { tableArray } }), asAdmin)

    const { tables } = await readAll()
    expect(tables.map((row) => row.teamId).sort()).toEqual([a, b].sort())
  })

  test('addStaticTable refuses a serie that already has a table', async () => {
    await addTable()
    const before = await readAll()

    await expect(addTable()).rejects.toThrow('Serietabell finns redan.')

    expect(await readAll()).toEqual(before)
  })

  test('addStaticTable stores one table when sent twice at once', async () => {
    const results = await Promise.allSettled([addTable(), addTable()])

    expect(results.map((result) => result.status).sort()).toEqual(['fulfilled', 'rejected'])
    expect((await readAll()).tables).toHaveLength(2)
  })

  test('editStaticTable changes only the given serie', async () => {
    await addTable()
    await addTable(otherSerie)
    const before = await readAll()

    const data = await editInput()
    const result = await callServerFn(() => editStaticTable({ data }), asAdmin)

    expect(result).toEqual({ status: 200, message: 'StaticTable uppdaterade.' })
    const after = await readAll()
    expect(after.tables).toEqual([
      { ...before.tables[0], won: 9, lost: 3, points: 20 },
      { ...before.tables[1], won: 4, lost: 9, points: 9 },
      ...before.tables.slice(2),
    ])
    expect(await readPublicTable()).toEqual(['A 14 9 2 3 60-30 20', 'B 14 4 1 9 25-55 9'])
  })

  test.each(['addStaticTable', 'editStaticTable'] as const)(
    '%s refuses an empty table',
    async (name) => {
      const send = { addStaticTable, editStaticTable }[name]

      await expect(
        callServerFn<unknown>(() => send({ data: { tableArray: [] } }), asAdmin),
      ).rejects.toThrow('TableArray måste ha data.')
    },
  )
})

describe('without admin rights', () => {
  describe.each(['user', 'signedOut'] as const)('%s', (as) => {
    const expectRejected = async (write: () => Promise<unknown>) => {
      const before = await readAll()
      const error: unknown = await callServerFn(write, { as }).catch((thrown: unknown) => thrown)

      expect(isRedirect(error) && error.options.to).toBe('/unauthorized')
      expect(await readAll()).toEqual(before)
    }

    test('addStaticTable redirects and writes nothing', async () => {
      await expectRejected(() => addStaticTable({ data: tableInput() }))
    })

    test('editStaticTable redirects and writes nothing', async () => {
      await addTable()
      const data = await editInput()

      await expectRejected(() => editStaticTable({ data }))
    })
  })
})

describe('when a write fails halfway', () => {
  beforeEach(async () => {
    await db.execute(sql`
      CREATE FUNCTION reject_row() RETURNS trigger LANGUAGE plpgsql AS $$
      BEGIN
        RAISE EXCEPTION 'rejected by test';
      END $$`)
  })

  afterEach(async () => {
    await db.execute(sql`DROP FUNCTION reject_row CASCADE`)
  })

  test('addStaticTable stores no table if the serie cannot be marked', async () => {
    await db.execute(sql`
      CREATE TRIGGER reject_row BEFORE UPDATE ON series
      FOR EACH ROW EXECUTE FUNCTION reject_row()`)

    await expect(addTable()).rejects.toThrow()

    expect(await readAll()).toEqual({ tables: [], hasStatic: [false, false] })
  })

  test('addStaticTable does not mark the serie if the table cannot be stored', async () => {
    await db.execute(sql`
      CREATE TRIGGER reject_row BEFORE INSERT ON tables
      FOR EACH ROW WHEN (NEW.position = 2) EXECUTE FUNCTION reject_row()`)

    await expect(addTable()).rejects.toThrow()

    expect(await readAll()).toEqual({ tables: [], hasStatic: [false, false] })
  })

  test('editStaticTable changes no row if one of them fails', async () => {
    await addTable()
    const data = await editInput()
    const before = await readAll()
    await db.execute(sql`
      CREATE TRIGGER reject_row BEFORE UPDATE ON tables
      FOR EACH ROW WHEN (NEW.position = 2) EXECUTE FUNCTION reject_row()`)

    await expect(callServerFn(() => editStaticTable({ data }), asAdmin)).rejects.toThrow()

    expect(await readAll()).toEqual(before)
  })

  test('editStaticTable changes no row if one of them is missing', async () => {
    await addTable()
    const { tableArray } = await editInput()
    const before = await readAll()
    const data = { tableArray: [tableArray[0], { ...tableArray[1], tableId: 999 }] }

    await expect(callServerFn(() => editStaticTable({ data }), asAdmin)).rejects.toThrow(
      'Tabellrad saknas.',
    )

    expect(await readAll()).toEqual(before)
  })
})
