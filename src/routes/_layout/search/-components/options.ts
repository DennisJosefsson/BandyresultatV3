import type { Categories, SearchForm } from '@/lib/types/search'

export type Option<T> = { value: T; label: string }

type Value<K extends keyof SearchForm> = NonNullable<SearchForm[K]>

export const genders: Array<Option<Value<'selectedGender'>>> = [
  { value: 'all', label: 'Alla' },
  { value: 'men', label: 'Herrar' },
  { value: 'women', label: 'Damer' },
]

export const venues: Array<Option<Value<'homeGame'>>> = [
  { value: 'all', label: 'Alla' },
  { value: 'home', label: 'Hemma' },
  { value: 'away', label: 'Borta' },
]

export const outcomes: Array<Option<Value<'gameResult'>>> = [
  { value: 'all', label: 'Alla' },
  { value: 'win', label: 'Vinst' },
  { value: 'draw', label: 'Oavgjort' },
  { value: 'lost', label: 'Förlust' },
]

export const operators: Array<Option<Value<'goalDiffOperator'>>> = [
  { value: 'gte', label: 'Minst' },
  { value: 'lte', label: 'Högst' },
  { value: 'eq', label: 'Exakt' },
]

export const categories: Array<Option<Categories>> = [
  { value: 'regular', label: 'Grundserie' },
  { value: 'qualification', label: 'Kval' },
  { value: 'playoffseries', label: 'Slutspelsserie' },
  { value: 'eight', label: 'Åttondelsfinal' },
  { value: 'quarter', label: 'Kvartsfinal' },
  { value: 'semi', label: 'Semifinal' },
  { value: 'final', label: 'Final' },
]

type Order = `${Value<'orderVar'>}-${Value<'order'>}`

/** What to sort by and in which direction, as one choice. */
export const orders: Array<Option<Order>> = [
  { value: 'date-desc', label: 'Senaste först' },
  { value: 'date-asc', label: 'Äldsta först' },
  { value: 'totalGoals-desc', label: 'Flest mål i matchen' },
  { value: 'totalGoals-asc', label: 'Minst antal mål i matchen' },
  { value: 'goalDifference-desc', label: 'Största segrarna' },
  { value: 'goalDifference-asc', label: 'Största förlusterna' },
  { value: 'goalsScored-desc', label: 'Flest gjorda mål' },
  { value: 'goalsScored-asc', label: 'Minst antal gjorda mål' },
  { value: 'goalsConceded-desc', label: 'Flest insläppta mål' },
  { value: 'goalsConceded-asc', label: 'Minst antal insläppta mål' },
]

export const limits: Array<Option<number>> = [5, 10, 15, 20, 50].map((limit) => ({
  value: limit,
  label: `${limit}`,
}))
