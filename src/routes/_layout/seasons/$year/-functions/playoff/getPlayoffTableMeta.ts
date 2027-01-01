import { seasonIdCheck } from '@/lib/utils/utils'

export const getPlayoffTableMeta = ({ year, women }: { year: number; women: boolean }) => {
  const seasonYear = seasonIdCheck.parse(year)
  const breadCrumb = `Slutspelsträd`
  const title = `Bandyresultat - Slutspelsträd - ${women === true ? 'Damer' : 'Herrar'} ${seasonYear!}`
  const url = `https://bandyresultat.se/seasons/${year}/playoff/table?women=${women}`
  const description = `Slutspelsträd säsongen ${seasonYear} för ${women ? 'damer' : 'herrar'}`

  return { breadCrumb, meta: { title, url, description } }
}
