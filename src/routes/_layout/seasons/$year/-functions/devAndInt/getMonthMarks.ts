type MonthMark = {
  label: string
  /** How far along the slider the month starts, from 0 to 100. */
  position: number
}

/** Room for a month name on the narrowest screens, as a share of the slider. */
const minGap = 13

/**
 * Where each month starts on a slider with one step for each date. The first
 * date is the start of the serie, before any games, so it is not a month.
 * `first` is the date the slider begins at.
 */
export const getMonthMarks = (dates: Array<string>, first = 0): Array<MonthMark> => {
  const marks: Array<MonthMark> = []
  const format = new Intl.DateTimeFormat('sv-SE', { month: 'short', timeZone: 'UTC' })

  dates.forEach((date, index) => {
    if (index === 0) return
    const isNewMonth = index === 1 || date.slice(0, 7) !== dates[index - 1].slice(0, 7)
    if (!isNewMonth) return

    const position = ((index - first) / (dates.length - 1 - first)) * 100
    if (position > 100 - minGap) return

    // A month with few match days gives way to the one after it.
    const previous = marks.at(-1)
    if (previous && position - previous.position < minGap) marks.pop()

    marks.push({ label: format.format(new Date(date)).replace('.', ''), position })
  })

  return marks
}
