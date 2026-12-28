/** Whether any of the values contains the search text, whatever the case. */
export const matchesSearch = (search: string, values: Array<string | null | undefined>) => {
  const text = search.trim().toLocaleLowerCase('sv')

  return values.some((value) => value?.toLocaleLowerCase('sv').includes(text))
}
