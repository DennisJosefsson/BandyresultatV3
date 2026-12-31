import { useCopyToClipboard } from 'usehooks-ts'
import { Link, useLocation } from '@tanstack/react-router'
import type { SearchForm, SearchResult } from '@/lib/types/search'
import { clientEnv } from '@/lib/env/clientEnv'
import { toGameListItem } from '@/components/Common/Records/gameListItem'
import { GameCards } from '@/components/Common/Games/GameCards'
import { defaults } from '../-functions/searchForm'

type SearchResultsProps = {
  games: Array<SearchResult>
  search: SearchForm
  /** The search in words. */
  description: string
}

export function SearchResults({ games, search, description }: SearchResultsProps) {
  const [copiedText, copy] = useCopyToClipboard()
  const href = useLocation({ select: (location) => location.href })
  const showGender = !search.teamId && !['men', 'women'].includes(search.selectedGender ?? 'all')

  return (
    <section>
      <div className="mb-4 flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
        <div className="min-w-0">
          <h2 className="font-header text-lg font-semibold">
            {getTitle(games.length, games.length === (search.limit ?? defaults.limit))}
          </h2>
          <Description>{description}</Description>
        </div>
        <button
          type="button"
          onClick={() => copy(clientEnv.VITE_SITE_PROD_URL + href)}
          className="shrink-0 border bg-card px-3 py-2 text-sm font-medium outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
        >
          {copiedText ? 'Länken är kopierad' : 'Kopiera länk'}
        </button>
      </div>
      <div className="@container/records">
        <GameCards
          games={games.map((game) =>
            toGameListItem({
              ...game,
              serieName: showGender
                ? `${game.serie.serieName} ${game.women ? 'Damer' : 'Herrar'}`
                : game.serie.serieName,
            }),
          )}
        />
      </div>
    </section>
  )
}

const getTitle = (count: number, mayHaveMore: boolean) => {
  if (mayHaveMore) return `De ${count} första matcherna`
  return count === 1 ? '1 match' : `${count} matcher`
}

export function NoResults({ message, description }: { message: string; description: string }) {
  return (
    <section>
      <h2 className="font-header text-lg font-semibold">Inga matcher</h2>
      <Description>{description}</Description>
      <p className="mt-4 text-sm font-normal">{message} Prova att ta bort något villkor.</p>
    </section>
  )
}

function Description({ children }: { children: string }) {
  return (
    <p className="mt-1 max-w-prose text-sm font-normal text-muted-foreground first-letter:uppercase">
      {children}
    </p>
  )
}

const examples: Array<{ title: string; search: SearchForm }> = [
  { title: 'Matcherna med flest mål', search: { orderVar: 'totalGoals' } },
  {
    title: 'Största segrarna i slutspel',
    search: {
      orderVar: 'goalDifference',
      categoryArray: ['eight', 'quarter', 'semi', 'final'],
    },
  },
  { title: 'Bandy på annandagen', search: { inputDate: '26/12' } },
  {
    title: 'Finaler som var oavgjorda efter full tid',
    search: { categoryArray: ['final'], gameResult: 'draw' },
  },
]

/** In place of results, before the first search. */
export function SearchExamples() {
  return (
    <section>
      <h2 className="font-header text-lg font-semibold">Prova en sökning</h2>
      <ul className="mt-3 divide-y border bg-card">
        {examples.map(({ title, search }) => (
          <li key={title}>
            <Link
              to="/search"
              search={(prev) => ({ ...search, women: prev.women ?? false, submit: true })}
              className="block px-3 py-3 text-sm font-medium outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring @sm/records:px-4"
            >
              {title}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
