import type { CompareCategoryData } from '@/lib/types/compare'
import type { TableGroup } from './ResultTable'

/** A group for each division, with a row for each kind of serie. */
export const toCategoryGroups = (divisions: CompareCategoryData): Array<TableGroup> =>
  divisions.map(({ division, divisionName, tables }) => ({
    key: division,
    title: divisionName,
    rows: tables.flatMap(({ category, categoryName, tables: categoryTables }) =>
      categoryTables.map((numbers, index) => ({
        key: `${category}-${index}`,
        name: categoryName,
        numbers,
      })),
    ),
  }))
