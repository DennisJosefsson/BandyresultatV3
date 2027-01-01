import { seasonIdCheck } from '@/lib/utils/utils'

export const getTableMeta = ({
  group,
  year,
  women,
  table,
}: {
  group: string
  year: number
  women: boolean
  table: 'all' | 'home' | 'away'
}) => {
  const seasonYear = seasonIdCheck.parse(year)
  const breadCrumb = table === 'all' ? 'Tabell' : table === 'home' ? 'Hemmatabell' : 'Bortatabell'
  const title = `Bandyresultat - ${breadCrumb} - ${women === true ? 'Damer' : 'Herrar'} ${seasonYear!}`
  const url = `https://bandyresultat.se/seasons/${year}/${group}/tables/${table}?women=${women}`
  const description = `Serietabeller ${seasonYear} ${women ? 'damer' : 'herrar'}`

  return { breadCrumb, meta: { title, url, description } }
}
