import { seasonIdCheck } from '@/lib/utils/utils'

export const getGamesMeta = ({
  group,
  year,
  women,
}: {
  group: string
  year: number
  women: boolean
}) => {
  const seasonYear = seasonIdCheck.parse(year)
  const breadCrumb = 'Matcher'
  const title = `Bandyresultat - Matcher - ${women === true ? 'Damer' : 'Herrar'} ${seasonYear!}`
  const url = `https://bandyresultat.se/seasons/${year}/${group}/games?women=${women}`
  const description = `Matcher ${seasonYear} ${women ? 'damer' : 'herrar'}`

  return { breadCrumb, meta: { title, url, description } }
}
