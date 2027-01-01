import { useSuspenseQuery } from '@tanstack/react-query'
import { getFirstAndLastSeason } from '../-functions/getFirstAndLastSeasons'

export const useGetFirstAndLastSeason = () => {
  const { data } = useSuspenseQuery({
    queryKey: ['firstAndLastSeason'],
    queryFn: getFirstAndLastSeason,
    // Only changes when a season is added.
    staleTime: 10 * 60 * 1000,
  })
  if (!data) throw new Error('Missing firstAndLastSeason data')
  return data
}
