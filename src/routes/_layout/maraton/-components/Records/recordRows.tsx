import type {
  CurrInoffChampV2,
  GameRecordStreakV2,
  GeneralStatItemV2,
  MaxMinGoalGamesV2,
  RecordData,
  SeasonRecordStreakV2,
} from '@/lib/types/records'
import type { RecordRow } from '@/components/Common/Records/RecordList'
import { DatePeriod, Datum } from '@/components/Common/Date'

const averageFormat = new Intl.NumberFormat('sv-SE', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

export const statRows = (items: Array<GeneralStatItemV2>): Array<RecordRow> =>
  items.map(({ position, team, data }) => ({
    key: `${team.name}-${data}`,
    position,
    teams: [{ name: team.name, logo: team.logo }],
    value: data,
  }))

export const seasonTotalRows = (items: Array<RecordData>): Array<RecordRow> =>
  items.map(({ position, team, data, year }) => ({
    key: `${team.name}-${year}`,
    position,
    teams: [{ name: team.name, logo: team.logo }],
    detail: year,
    value: data,
  }))

export const seasonAverageRows = (items: Array<RecordData>): Array<RecordRow> =>
  seasonTotalRows(items).map((row, index) => ({
    ...row,
    value: averageFormat.format(items[index].data),
  }))

export const gameRows = (games: Array<MaxMinGoalGamesV2>): Array<RecordRow> =>
  games.map(({ position, home, away, result, date }) => ({
    key: `${home.casualName}-${away.casualName}-${date}`,
    position,
    teams: [
      { name: home.casualName, logo: home.logo },
      { name: away.casualName, logo: away.logo },
    ],
    value: result,
    valueDetail: <Datum>{date}</Datum>,
  }))

export const gameStreakRows = (streaks: Array<GameRecordStreakV2>): Array<RecordRow> =>
  streaks.map(({ position, team, count, startDate, endDate }) => ({
    key: `${team.name}-${startDate}`,
    position,
    teams: [{ name: team.casualName, logo: team.logo }],
    detail: <DatePeriod start={startDate} end={endDate} />,
    value: count,
  }))

export const seasonStreakRows = (streaks: Array<SeasonRecordStreakV2>): Array<RecordRow> =>
  streaks.map(({ position, team, count, startYear, endYear }) => ({
    key: `${team.name}-${startYear}`,
    position,
    teams: [{ name: team.casualName, logo: team.logo }],
    detail: `${startYear} – ${endYear}`,
    value: count,
  }))

/** The latest unofficial champions, with the current one first. */
export const unofficialChampionRows = (games: Array<CurrInoffChampV2>): Array<RecordRow> =>
  games.map(({ date, team, opp, result }, index) => ({
    key: `${team.name}-${date}`,
    position: index + 1,
    teams: [{ name: team.casualName, logo: team.logo }],
    detail: <Datum>{date}</Datum>,
    value: result,
    valueDetail: `mot ${opp.shortName}`,
  }))
