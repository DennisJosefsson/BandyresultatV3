/**
 * At most seven items: the first page, the last and those around the current.
 * `null` stands for the pages that are left out.
 */
export const getPageNumbers = (page: number, lastPage: number): Array<number | null> => {
  const range = (from: number, to: number) =>
    Array.from({ length: to - from + 1 }, (_, index) => from + index)

  if (lastPage <= 7) return range(1, lastPage)
  if (page <= 4) return [...range(1, 5), null, lastPage]
  if (page >= lastPage - 3) return [1, null, ...range(lastPage - 4, lastPage)]
  return [1, null, ...range(page - 1, page + 1), null, lastPage]
}
