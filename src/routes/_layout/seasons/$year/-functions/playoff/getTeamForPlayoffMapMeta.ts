import { seasonIdCheck } from '@/lib/utils/utils'

export const getTeamsForPlayoffMapMeta = ({ year, women }: { year: number; women: boolean }) => {
  const seasonYear = seasonIdCheck.parse(year)
  const breadCrumb = `Karta`
  const title = `Bandyresultat - Slutspelskarta - ${women === true ? 'Damer' : 'Herrar'} ${seasonYear!}`
  const url = `https://bandyresultat.se/seasons/${year}/playoff/map?women=${women}`
  const description = `Slutspelskarta säsongen ${seasonYear} för ${women ? 'damer' : 'herrar'}`

  return { breadCrumb, meta: { title, url, description } }
}
