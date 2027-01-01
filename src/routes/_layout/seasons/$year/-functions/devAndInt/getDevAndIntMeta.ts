import { seasonIdCheck } from '@/lib/utils/utils'

export const getDevAndIntMeta = ({
  group,
  year,
  women,
  origin,
}: {
  group: string
  year: number
  women: boolean
  origin: 'interval' | 'development'
}) => {
  const seasonYear = seasonIdCheck.parse(year)
  const breadCrumb = origin === 'development' ? 'Utveckling' : 'Intervall'

  const title =
    origin === 'development'
      ? `Bandyresultat - Utveckling - ${women === true ? 'Damer' : 'Herrar'} ${seasonYear!}`
      : `Bandyresultat - Intervall - ${women === true ? 'Damer' : 'Herrar'} ${seasonYear!}`
  const url =
    origin === 'development'
      ? `https://bandyresultat.se/seasons/${year}/${group}/development?women=${women}`
      : `https://bandyresultat.se/seasons/${year}/${group}/interval?women=${women}`
  const description =
    origin === 'development'
      ? `Utvecklingen omgång för omgång ${seasonYear}`
      : `Utvecklingen mellan olika omgångar ${seasonYear}`

  return { breadCrumb, meta: { title, url, description } }
}
