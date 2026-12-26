import { expect, test } from 'vitest'
import type { CompareCatTableRow } from '@/lib/types/compare'
import { compareSortDivisionFunction } from './compareSortFunctions'

const row = (division: number, category: string, totalGames: number) =>
  ({
    category,
    totalGames,
    serie: { division },
  }) as CompareCatTableRow

test('groups tables by division, then by category', () => {
  const result = compareSortDivisionFunction([
    row(2, 'regular', 1),
    row(1.5, 'qualification', 2),
    row(1, 'regular', 3),
    row(1, 'final', 4),
    row(1, 'regular', 5),
  ])

  expect(result).toMatchObject([
    {
      division: '1',
      divisionName: 'Högsta divisionen',
      tables: [
        {
          category: 'regular',
          categoryName: 'Grundserie',
          tables: [{ totalGames: 3 }, { totalGames: 5 }],
        },
        {
          category: 'final',
          categoryName: 'Final',
          tables: [{ totalGames: 4 }],
        },
      ],
    },
    {
      division: '1.5',
      divisionName: 'Kval till högsta divisionen',
    },
    { division: '2', divisionName: 'Näst högsta divisionen' },
  ])
})
