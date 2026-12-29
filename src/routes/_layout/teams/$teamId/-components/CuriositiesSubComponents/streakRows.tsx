import type { TeamPlayoffStreakV2, TeamStreakV2 } from '@/lib/types/team'
import type { RecordRow } from '@/components/Common/Records/RecordList'
import { DatePeriod } from '@/components/Common/Date'

const maxRows = 5

/** Streaks come with the longest first. Equally long ones share a position. */
function getPosition(streaks: Array<{ count: number }>, count: number) {
  return streaks.findIndex((streak) => streak.count === count) + 1
}

export const gameStreakRows = (streaks: Array<TeamStreakV2>): Array<RecordRow> =>
  streaks.slice(0, maxRows).map(({ count, startDate, endDate }) => ({
    key: startDate,
    position: getPosition(streaks, count),
    label: <DatePeriod start={startDate} end={endDate} />,
    value: count,
  }))

export const seasonStreakRows = (streaks: Array<TeamPlayoffStreakV2>): Array<RecordRow> =>
  streaks.slice(0, maxRows).map(({ count, startYear, endYear }) => ({
    key: startYear,
    position: getPosition(streaks, count),
    label: `${startYear} – ${endYear}`,
    value: count,
  }))
