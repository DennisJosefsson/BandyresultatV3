import type { FormEvent } from 'react'
import { useState } from 'react'
import { getRouteApi, useNavigate, useRouterState } from '@tanstack/react-router'
import type { SearchForm } from '@/lib/types/search'
import { cn } from '@/lib/utils/utils'
import { RecordPage } from '@/components/Common/Records/RecordLayout'
import { NoResults, SearchExamples, SearchResults } from './SearchResults'
import { SearchFields } from './SearchFields'
import { useGetFirstAndLastSeason } from '../../seasons/$year/-hooks/useGetFirstAndLastSeason'
import { cleanSearch, describeSearch, formatSeason, sortTeams } from '../-functions/searchForm'
import { parseSearchRequest } from '../-functions/parseSearchRequest'

const searchRoute = getRouteApi('/_layout/search')
const indexRoute = getRouteApi('/_layout/search/')

const button =
  'h-10 px-4 text-sm font-semibold outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-60'

/** Starts over when the address changes, as with Back or a link to a search. */
const Search = () => {
  const search = searchRoute.useSearch()
  return <SearchPage key={JSON.stringify(search)} />
}

const SearchPage = () => {
  const { submit: _submit, level: _level, women, ...search } = searchRoute.useSearch()
  const results = indexRoute.useLoaderData()
  const teams = searchRoute.useLoaderData()
  const seasons = useGetFirstAndLastSeason()
  const navigate = useNavigate({ from: '/search' })
  const isSearching = useRouterState({ select: (state) => state.isLoading })

  const [form, setForm] = useState<SearchForm>(search)
  const [errors, setErrors] = useState<Partial<Record<string, string>>>({})
  // Only narrow screens hide the form, to put the results at the top.
  const [isOpen, setIsOpen] = useState(!results || results.status === 400)

  const teamOptions = sortTeams(teams, women ?? false).map((team) => ({
    value: team.teamId,
    label: team.women ? `${team.name}, damer` : team.name,
    women: team.women,
  }))

  const submit = (event: FormEvent) => {
    event.preventDefault()
    const next = cleanSearch(form)
    const { error } = parseSearchRequest(next, { year: formatSeason(seasons.lastSeason) })
    if (error) {
      setErrors(
        Object.fromEntries(error.issues.map((issue) => [String(issue.path[0]), issue.message])),
      )
      // The first one may be out of view.
      document.getElementById(String(error.issues[0].path[0]))?.focus()
      return
    }
    setErrors({})
    setIsOpen(false)
    navigate({ search: { ...next, women, submit: true } })
  }

  const description = describeSearch(
    search,
    (teamId) => teamOptions.find(({ value }) => value === teamId)?.label,
  ).join(', ')

  return (
    <div className="@container/records">
      <RecordPage title="Sök matcher">
        <div className="grid grid-cols-1 items-start gap-8 @4xl/records:grid-cols-[20rem_minmax(0,1fr)]">
          <div>
            {isOpen ? null : (
              <button
                type="button"
                onClick={() => setIsOpen(true)}
                className={cn(button, 'w-full border bg-card hover:bg-muted @4xl/records:hidden')}
              >
                Ändra sökningen
              </button>
            )}
            <form
              noValidate
              onSubmit={submit}
              className={cn('flex flex-col gap-6', !isOpen && 'hidden @4xl/records:flex')}
            >
              <SearchFields
                form={form}
                errors={errors}
                teams={teamOptions}
                seasons={seasons}
                onChange={(changes) => setForm((prev) => ({ ...prev, ...changes }))}
              />
              {/* Stays in view, so that a short search needs no scrolling. */}
              <div className="sticky bottom-0 border-t bg-main-background py-3">
                {Object.keys(errors).length > 0 ? (
                  <p role="alert" className="mb-2 text-sm font-medium text-destructive">
                    Något i sökningen behöver rättas.
                  </p>
                ) : null}
                <div className="flex gap-2">
                  <button
                    type="submit"
                    disabled={isSearching}
                    className={cn(button, 'flex-1 bg-primary text-primary-foreground')}
                  >
                    {isSearching ? 'Söker…' : 'Sök'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setForm({})
                      setErrors({})
                      setIsOpen(true)
                      navigate({ search: { women } })
                    }}
                    className={cn(button, 'border bg-card hover:bg-muted')}
                  >
                    Rensa
                  </button>
                </div>
              </div>
            </form>
          </div>
          <div className={cn('min-w-0', isSearching && 'opacity-50')}>
            {!results ? <SearchExamples /> : null}
            {results?.status === 200 ? (
              <SearchResults
                games={results.searchResult}
                search={search}
                description={description}
              />
            ) : null}
            {results?.status === 404 ? (
              <NoResults message={results.message} description={description} />
            ) : null}
            {results?.status === 400 ? (
              <p role="alert" className="text-sm font-medium text-destructive">
                {results.message}
              </p>
            ) : null}
          </div>
        </div>
      </RecordPage>
    </div>
  )
}

export default Search
