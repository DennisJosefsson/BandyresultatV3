import type { ReactNode } from 'react'
import { ChevronLeftIcon, ChevronRightIcon } from 'lucide-react'
import { getRouteApi } from '@tanstack/react-router'
import { Button } from '@/components/base/ui/button'
import TeamSeason from './TeamSeason'
import Series from './Series'
import PlayoffSeason from './PlayoffSeason'
import Metadata from './Metadata'

const route = getRouteApi('/_layout/dashboard/season/$seasonId/')

type SeasonLinkProps = {
  /** Without a season the button is shown but cannot be used. */
  season: { seasonId: number; women: boolean | null } | undefined
  variant?: 'default' | 'outline'
  size?: 'default' | 'icon'
  label?: string
  children: ReactNode
}

const SeasonLink = ({
  season,
  variant = 'outline',
  size = 'default',
  label,
  children,
}: SeasonLinkProps) => {
  if (!season) {
    return (
      <Button variant={variant} size={size} aria-label={label} disabled>
        {children}
      </Button>
    )
  }

  return (
    <Button
      variant={variant}
      size={size}
      aria-label={label}
      title={label}
      render={
        <route.Link
          to="/dashboard/season/$seasonId"
          params={{ seasonId: season.seasonId }}
          search={{ women: Boolean(season.women) }}
        >
          {children}
        </route.Link>
      }
      nativeButton={false}
    />
  )
}

const Season = () => {
  const { season, nextCurrentSeason, prevCurrentSeason, currentOtherGenderSeason } =
    route.useLoaderData()

  const menSeason = season.women ? currentOtherGenderSeason : season
  const womenSeason = season.women ? season : currentOtherGenderSeason

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-4 py-2">
      <div className="flex flex-row flex-wrap items-center justify-between gap-2">
        <div className="flex flex-row items-center gap-2">
          <SeasonLink season={prevCurrentSeason} size="icon" label="Föregående säsong">
            <ChevronLeftIcon />
          </SeasonLink>
          <h1 className="text-lg font-semibold tabular-nums">
            {season.year}
            <span className="sr-only">{season.women ? ' damer' : ' herrar'}</span>
          </h1>
          <SeasonLink season={nextCurrentSeason} size="icon" label="Nästa säsong">
            <ChevronRightIcon />
          </SeasonLink>
        </div>
        <div className="flex flex-row">
          <SeasonLink season={menSeason} variant={season.women ? 'outline' : 'default'}>
            Herrar
          </SeasonLink>
          <SeasonLink season={womenSeason} variant={season.women ? 'default' : 'outline'}>
            Damer
          </SeasonLink>
        </div>
      </div>
      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <Series />
        <div className="flex flex-col gap-4">
          <Metadata />
          <PlayoffSeason />
          <TeamSeason />
        </div>
      </div>
    </div>
  )
}

export default Season
