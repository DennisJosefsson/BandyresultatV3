import { expect, test } from 'vitest'
import { parseUpdateDate } from './parseUpdateDate'

const input = {
  gameId: 1,
  homeTeamGameId: 2,
  awayTeamGameId: 3,
  date: '2024-02-29',
}

test('accepts a real date', () => {
  expect(parseUpdateDate.parse(input)).toEqual(input)
})

test.each(['2025-02-29', '29/2 2024', '2024-2-9', ''])('rejects the date "%s"', (date) => {
  const result = parseUpdateDate.safeParse({ ...input, date })

  expect(result.error?.issues[0].message).toBe('Fel datumformat.')
})
