import { seasonIdCheck } from '@/lib/utils/utils'

export const getPlayoffStatsMeta = ({ year, women }: { year: number; women: boolean }) => {
  const seasonYear = seasonIdCheck.parse(year)
  const breadCrumb = `Statistik`
  const title = `Bandyresultat - Statistik slutspelsmatcher - ${women === true ? 'Damer' : 'Herrar'} ${seasonYear!}`
  const url = `https://bandyresultat.se/seasons/${year}/playoff/stats?women=${women}`
  const description = `Statistik slutspelsmatcher säsongen ${seasonYear} för ${women ? 'damer' : 'herrar'}`

  return { breadCrumb, meta: { title, url, description } }
}
