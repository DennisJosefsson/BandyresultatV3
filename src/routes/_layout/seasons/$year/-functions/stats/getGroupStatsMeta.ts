import { seasonIdCheck } from '@/lib/utils/utils'

export const getGroupStatsMeta = ({
  group,
  year,
  women,
}: {
  group: string
  year: number
  women: boolean
}) => {
  const seasonYear = seasonIdCheck.parse(year)
  const breadCrumb = 'Statistik'
  const title = `Bandyresultat - Statistik - ${women === true ? 'Damer' : 'Herrar'} ${seasonYear!}`
  const url = `https://bandyresultat.se/seasons/${year}/${group}/stats?women=${women}`
  const description = `Statistik ${seasonYear} ${women ? 'damer' : 'herrar'}`

  return { breadCrumb, meta: { title, url, description } }
}
