import { beforeEach, expect, test } from 'vitest'
import { callServerFn } from '@tests/helpers/callServerFn'
import { createTeams, resetDb } from '@tests/db/helpers'
import { getCompareMeta } from './getCompareMeta'

beforeEach(resetDb)

const getMeta = (teamArray: Array<number>) =>
  callServerFn(() => getCompareMeta({ data: { teamArray, women: false } }))

test('names both teams in the breadcrumb, with short names for small screens', async () => {
  const teamArray = await createTeams(['Spillersboda', 'Wattholma'])

  expect(await getMeta(teamArray)).toMatchObject({
    status: 200,
    breadCrumb: { label: 'Spillersboda - Wattholma', shortLabel: 'Spille - Wattho' },
    meta: { title: 'Bandyresultat - Inbördes möten: Spillersboda - Wattholma' },
  })
})

test('has a general breadcrumb when there are not two teams', async () => {
  const teamArray = await createTeams(['Spillersboda'])

  expect(await getMeta(teamArray)).toMatchObject({
    status: 400,
    breadCrumb: { label: 'Inbördes möten', shortLabel: 'Möten' },
  })
})
