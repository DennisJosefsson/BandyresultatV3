const format = new Intl.DateTimeFormat('sv-SE', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
})

/**
 * What to call each date, such as "21 jan 2022". The first one is the start of
 * the serie, before any games.
 */
export const getDateOptions = (dates: Array<string>) =>
  dates.map((date, index) =>
    index === 0 ? 'Seriestart' : format.format(new Date(date)).replace('.', ''),
  )
