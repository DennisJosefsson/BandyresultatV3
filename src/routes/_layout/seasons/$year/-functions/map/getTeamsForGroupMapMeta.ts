import { seasonIdCheck } from '@/lib/utils/utils'

export const getTeamsForGroupMapMeta = ({
  group,
  year,
  women,
}: {
  group: string
  year: number
  women: boolean
}) => {
  const seasonYear = seasonIdCheck.parse(year)
  const breadCrumb = 'Karta'
  const title = `Bandyresultat - Karta - ${women === true ? 'Damer' : 'Herrar'} ${seasonYear!}`
  const url = `https://bandyresultat.se/seasons/${year}/${group}/map?women=${women}`
  const description = `Karta ${seasonYear} ${women ? 'damer' : 'herrar'}`

  return { breadCrumb, meta: { title, url, description } }
}
