import { expect, test } from 'vitest'
import { getMonthMarks } from './getMonthMarks'

const labels = (dates: Array<string>) => getMonthMarks(dates).map((mark) => mark.label)

const days = (month: string, count: number) =>
  Array.from({ length: count }, (_, i) => `${month}-${String(i + 1).padStart(2, '0')}`)

test('marks where each month starts', () => {
  const dates = ['2025-10-31', ...days('2025-11', 5), ...days('2025-12', 5)]

  expect(getMonthMarks(dates)).toEqual([
    { label: 'nov', position: 10 },
    { label: 'dec', position: 60 },
  ])
})

test('leaves out a month with too few match days to fit its name', () => {
  expect(
    labels(['2025-09-30', ...days('2025-10', 1), ...days('2025-11', 10), ...days('2025-12', 9)]),
  ).toEqual(['nov', 'dec'])
})

test('leaves out a month that starts at the very end', () => {
  expect(labels(['2025-10-31', ...days('2025-11', 19), ...days('2025-12', 1)])).toEqual(['nov'])
})

test('handles a serie with a single match day', () => {
  expect(labels(['2025-10-31', '2025-11-01'])).toEqual([])
})

test('places the months on a slider that begins at the first match day', () => {
  const dates = ['2025-10-31', ...days('2025-11', 5), ...days('2025-12', 6)]

  expect(getMonthMarks(dates, 1)).toEqual([
    { label: 'nov', position: 0 },
    { label: 'dec', position: 50 },
  ])
})
