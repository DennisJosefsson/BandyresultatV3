import type { SearchForm } from '@/lib/types/search'
import { categories, operators, orders, outcomes } from '../-components/options'

export const defaults = {
  order: 'desc',
  orderVar: 'date',
  limit: 10,
  gameResult: 'all',
  homeGame: 'all',
  selectedGender: 'all',
  goalsScoredOperator: 'gte',
  goalsConcededOperator: 'lte',
  goalDiffOperator: 'gte',
} as const satisfies SearchForm

const goalFields = ['goalsScored', 'goalsConceded', 'goalDiff'] as const

/** Leaves out what makes no difference, for a short address. */
export const cleanSearch = (form: SearchForm): SearchForm => {
  const search = { ...form }
  for (const field of goalFields) {
    // Kept with its number also when it is the default.
    if (search[field] === undefined) delete search[`${field}Operator`]
    else search[`${field}Operator`] ??= defaults[`${field}Operator`]
  }
  if (search.categoryArray?.length === categories.length) delete search.categoryArray

  return Object.fromEntries(
    Object.entries(search).filter(
      ([field, value]) =>
        value !== undefined &&
        value !== '' &&
        (field.endsWith('Operator') || value !== defaults[field as keyof typeof defaults]),
    ),
  )
}

/** Seasons were played in one calendar year until 1963. */
export const formatSeason = (year: number) => (year < 1964 ? `${year}` : `${year - 1}/${year}`)

const getLabel = <T>(options: Array<{ value: T; label: string }>, value: T) =>
  options.find((option) => option.value === value)?.label ?? ''

const goalNames = {
  goalsScored: 'gjorda mål',
  goalsConceded: 'insläppta mål',
  goalDiff: 'måls skillnad',
}

/** The search in words, one for each condition. */
export const describeSearch = (
  search: SearchForm,
  getTeamName: (teamId: number) => string | undefined,
): Array<string> => {
  const parts: Array<string | undefined> = []

  if (search.teamId) parts.push(getTeamName(search.teamId))
  if (search.opponentId) parts.push(`mot ${getTeamName(search.opponentId)}`)
  if (!search.teamId && search.selectedGender === 'men') parts.push('herrar')
  if (!search.teamId && search.selectedGender === 'women') parts.push('damer')
  if (search.homeGame === 'home') parts.push('hemma')
  if (search.homeGame === 'away') parts.push('borta')
  if (search.gameResult && search.gameResult !== 'all') {
    const outcome = getLabel(outcomes, search.gameResult).toLowerCase()
    // The game may have been decided later, and is then listed with that result.
    parts.push(search.gameResult === 'draw' ? `${outcome} efter full tid` : outcome)
  }
  if (search.result) parts.push(`resultat ${search.result}`)
  for (const field of goalFields) {
    if (search[field] === undefined) continue
    const operator = search[`${field}Operator`] ?? defaults[`${field}Operator`]
    parts.push(
      `${getLabel(operators, operator).toLowerCase()} ${search[field]} ${goalNames[field]}`,
    )
  }
  if (search.categoryArray) {
    parts.push(
      categories
        .filter(({ value }) => search.categoryArray?.includes(value))
        .map(({ label }) => label.toLowerCase())
        .join(' eller '),
    )
  }
  if (search.startSeason && search.startSeason === search.endSeason) {
    parts.push(`säsongen ${formatSeason(search.startSeason)}`)
  } else {
    if (search.startSeason) parts.push(`från ${formatSeason(search.startSeason)}`)
    if (search.endSeason) parts.push(`till ${formatSeason(search.endSeason)}`)
  }
  if (search.inputDate) parts.push(`datum ${search.inputDate}`)
  parts.push(
    getLabel(
      orders,
      `${search.orderVar ?? defaults.orderVar}-${search.order ?? defaults.order}`,
    ).toLowerCase(),
  )

  return parts.filter((part) => part !== undefined)
}

/**
 * The teams now in the top divisions first, then all others. Within both, those
 * of the chosen gender come first. Otherwise keeps the order.
 */
export const sortTeams = <T extends { women: boolean; isTopDivision: boolean }>(
  teams: Array<T>,
  women: boolean,
): Array<T> => {
  const getPlace = (team: T) => (team.isTopDivision ? 0 : 2) + (team.women === women ? 0 : 1)
  return teams.toSorted((a, b) => getPlace(a) - getPlace(b))
}
