import { describe, expect, test } from 'vitest'
import type { LeagueTableRow } from './leagueTableSort'
import { defaultSort, nextSort, sortLeagueTable } from './leagueTableSort'

const row = (casualName: string, numbers: Partial<LeagueTableRow>): LeagueTableRow => ({
  totalGames: 0,
  totalWins: 0,
  totalDraws: 0,
  totalLost: 0,
  totalGoalsScored: 0,
  totalGoalsConceded: 0,
  totalGoalDifference: 0,
  totalPoints: 0,
  ...numbers,
  team: {
    teamId: 1,
    teamnameId: 1,
    logoId: 1,
    name: casualName,
    casualName,
    shortName: casualName,
    logo: { teamlogoId: '1', logoId: 1, hasDark: false },
  },
})

const names = (rows: Array<LeagueTableRow>) => rows.map(({ team }) => team.casualName)

describe('sortLeagueTable', () => {
  test('orders by points, goal difference, goals scored and name', () => {
    const rows = [
      row('Örebro', { totalPoints: 4, totalGoalDifference: 2, totalGoalsScored: 9 }),
      row('Bollnäs', { totalPoints: 4, totalGoalDifference: 2, totalGoalsScored: 10 }),
      row('Åby', { totalPoints: 4, totalGoalDifference: 2, totalGoalsScored: 9 }),
      row('Vetlanda', { totalPoints: 4, totalGoalDifference: 3, totalGoalsScored: 5 }),
      row('Edsbyn', { totalPoints: 5, totalGoalDifference: -8, totalGoalsScored: 1 }),
    ]

    expect(names(sortLeagueTable(rows, defaultSort))).toEqual([
      'Edsbyn',
      'Vetlanda',
      'Bollnäs',
      'Åby',
      'Örebro',
    ])
  })

  test('keeps the league order between equal teams in both directions', () => {
    const rows = [
      row('Falun', { totalSeasons: 2, totalPoints: 10 }),
      row('Sirius', { totalSeasons: 5, totalPoints: 1 }),
      row('Edsbyn', { totalSeasons: 2, totalPoints: 20 }),
    ]

    expect(names(sortLeagueTable(rows, { key: 'totalSeasons', direction: 'desc' }))).toEqual([
      'Sirius',
      'Edsbyn',
      'Falun',
    ])
    expect(names(sortLeagueTable(rows, { key: 'totalSeasons', direction: 'asc' }))).toEqual([
      'Edsbyn',
      'Falun',
      'Sirius',
    ])
  })
})

test('nextSort starts with the highest and then turns the order', () => {
  const first = nextSort(defaultSort, 'totalWins')
  expect(first).toEqual({ key: 'totalWins', direction: 'desc' })

  const second = nextSort(first, 'totalWins')
  expect(second).toEqual({ key: 'totalWins', direction: 'asc' })
  expect(nextSort(second, 'totalWins')).toEqual(first)
})
