import { expect, test } from 'vitest'
import { filterTeams } from './filterTeams'

const team = (name: string, casualName: string, shortName: string) => ({
  teamname: { name, casualName, shortName },
})
const villa = team('Villa Lidköping BK', 'Villa', 'VLBK')
const aik = team('AIK Bandy', 'AIK', 'AIK')
const teams = [villa, aik]

test('finds teams by any of their names, with spaces', () => {
  expect(filterTeams(teams, 'villa l')).toEqual([villa])
  expect(filterTeams(teams, ' vlbk ')).toEqual([villa])
  expect(filterTeams(teams, 'LIDKÖ')).toEqual([villa])
  expect(filterTeams(teams, 'x')).toEqual([])
})

test('gives all teams without a text', () => {
  expect(filterTeams(teams, ' ')).toEqual(teams)
})
