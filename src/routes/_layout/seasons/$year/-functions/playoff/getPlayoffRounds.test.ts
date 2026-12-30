import { expect, test } from 'vitest'
import type { FinalAndBronze, PlayoffTree } from '@/lib/types/table'
import { getPlayoffRounds } from './getPlayoffRounds'

const categories = { S: 'semi', Q: 'quarter', E: 'eight' }

/** Groups by code with the ids of their teams, such as `{ S1: [1, 2] }`. */
const createTree = (groups: Record<string, Array<number>>, prefix = '') =>
  Object.entries(categories)
    .map(([letter, category]) => ({
      category: prefix + category,
      groupArray: Object.entries(groups)
        .filter(([code]) => code.startsWith(letter))
        .map(([code, teamIds]) => ({
          group: prefix + code,
          groupArray: teamIds.map((teamId) => ({ team: { teamId } })),
        })),
    }))
    .filter((round) => round.groupArray.length > 0) as unknown as Array<PlayoffTree>

const createFinal = (...teamIds: Array<number>) =>
  ({
    games: teamIds.length > 0 ? [{ homeTeamId: teamIds[0], awayTeamId: teamIds[1] }] : [],
  }) as unknown as FinalAndBronze

const places = (round: ReturnType<typeof getPlayoffRounds>[number]) =>
  round.groups.map(({ slot }) => slot)

const winners = (round: ReturnType<typeof getPlayoffRounds>[number]) =>
  round.groups.map(({ winnerId }) => winnerId)

test('places groups by their code when one is missing', () => {
  const tree = createTree({ S1: [1, 2], S2: [3, 4], Q2: [2, 5], Q3: [3, 6], Q4: [4, 7] })
  const [, quarterfinals] = getPlayoffRounds(tree, createFinal(1, 3))

  expect(quarterfinals.slots).toBe(4)
  expect(places(quarterfinals)).toEqual([2, 3, 4])
  expect(quarterfinals.lines).toEqual([
    { from: 2, to: 1 },
    { from: 3, to: 2 },
    { from: 4, to: 2 },
  ])
})

test('has two places when there are only two groups', () => {
  const tree = createTree({ S1: [1, 2], S2: [3, 4], Q1: [2, 5], Q2: [4, 6] })
  const [, quarterfinals] = getPlayoffRounds(tree, createFinal(1, 3))

  expect(quarterfinals.slots).toBe(2)
  expect(quarterfinals.lines).toEqual([
    { from: 1, to: 1 },
    { from: 2, to: 2 },
  ])
})

test('has four places when the only two groups are not the first', () => {
  const [quarterfinals] = getPlayoffRounds(createTree({ Q1: [1, 2], Q3: [3, 4] }), null)

  expect(quarterfinals.slots).toBe(4)
  expect(places(quarterfinals)).toEqual([1, 3])
})

test('knows the winner as the team in a later round', () => {
  const tree = createTree({ S1: [1, 2], S2: [3, 4], Q1: [1, 5], Q2: [6, 2], E1: [5, 8] })
  const [semifinals, quarterfinals, eights] = getPlayoffRounds(tree, createFinal(2, 3))

  expect(winners(semifinals)).toEqual([2, 3])
  expect(winners(quarterfinals)).toEqual([1, 2])
  expect(winners(eights)).toEqual([5])
})

test('finds the winner of a quarterfinal that led straight to the final', () => {
  const tree = createTree({ S2: [3, 4], Q1: [1, 5], Q3: [3, 6] })
  const [semifinals, quarterfinals] = getPlayoffRounds(tree, createFinal(1, 3))

  expect(places(semifinals)).toEqual([2])
  expect(winners(quarterfinals)).toEqual([1, 3])
  expect(quarterfinals.lines).toEqual([{ from: 3, to: 2 }])
})

test('has no winner while the next round has no games', () => {
  const tree = createTree({ S1: [], S2: [], Q1: [1, 2], Q2: [], Q3: [3, 4], Q4: [] })
  const [semifinals, quarterfinals] = getPlayoffRounds(tree, createFinal())

  expect(winners(semifinals)).toEqual([null, null])
  expect(winners(quarterfinals)).toEqual([null, null, null, null])
  expect(quarterfinals.lines).toHaveLength(4)
})

test('draws no lines to the semifinals when they were drawn in another way', () => {
  const tree = createTree({
    S1: [1, 3],
    S2: [2, 4],
    Q1: [1, 5],
    Q2: [2, 6],
    Q3: [3, 7],
    Q4: [4, 8],
  })
  const [semifinals, quarterfinals] = getPlayoffRounds(tree, createFinal(1, 2))

  expect(quarterfinals.lines).toEqual([])
  expect(semifinals.lines).toHaveLength(2)
})

test('reads the group codes of cups', () => {
  const tree = createTree({ S1: [1, 2], S2: [3, 4] }, 'cup-')
  const [semifinals] = getPlayoffRounds(tree, createFinal(1, 4))

  expect(places(semifinals)).toEqual([1, 2])
  expect(winners(semifinals)).toEqual([1, 4])
})
