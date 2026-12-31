import { expect, test } from 'vitest'
import { groupByDecade } from './groupByDecade'

test('groups seasons by the decade they ended in, the latest first', () => {
  const season = (seasonId: number, year: string) => ({ seasonId, year })
  const decades = groupByDecade([
    season(1950, '1950'),
    season(2000, '1999/2000'),
    season(2001, '2000/2001'),
    season(1999, '1998/1999'),
  ])

  expect(decades.map(({ name, seasons }) => [name, seasons.map(({ year }) => year)])).toEqual([
    ['2000-talet', ['2000/2001', '1999/2000']],
    ['1990-talet', ['1998/1999']],
    ['1950-talet', ['1950']],
  ])
})
