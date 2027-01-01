import { seasonIdCheck } from '@/lib/utils/utils'

export const getPlayoffGamesMeta = ({ year, women }: { year: number; women: boolean }) => {
  const seasonYear = seasonIdCheck.parse(year)
  const breadCrumb = `Matcher`
  const title = `Bandyresultat - Slutspelsmatcher - ${women === true ? 'Damer' : 'Herrar'} ${seasonYear!}`
  const url = `https://bandyresultat.se/seasons/${year}/playoff/games?women=${women}`
  const description = `Slutspelsmatcher säsongen ${seasonYear} för ${women ? 'damer' : 'herrar'}`

  return { breadCrumb, meta: { title, url, description } }
}
