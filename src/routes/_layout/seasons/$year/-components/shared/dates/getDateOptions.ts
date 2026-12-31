const format = new Intl.DateTimeFormat('sv-SE', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
})

/**
 * What to call each date, such as "21 jan 2022". The first one is the start of
 * the serie, before any games, and can be called something else.
 */
export const getDateOptions = (dates: Array<string>, startLabel = 'Seriestart') =>
  dates.map((date, index) =>
    index === 0 ? startLabel : format.format(new Date(date)).replace('.', ''),
  )
