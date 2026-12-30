import type { ReactNode } from 'react'
import { Link, useLoaderData, useParams, useSearch } from '@tanstack/react-router'
import PlayoffLinks from './PlayoffLinks'
import { LinkRows, linkRow } from './PageCard'
import CupRows from './CupRows'

/** What there is to see from a season. */
const SeasonStart = () => {
  const data = useLoaderData({ from: '/_layout/seasons/$year' })
  const year = useParams({ from: '/_layout/seasons/$year', select: (params) => params.year })
  const search = useSearch({ from: '__root__', select: ({ women }) => ({ women }) })

  return (
    <div className="@container/records">
      <div className="flex max-w-7xl flex-col gap-10 pb-10">
        {/* The season is already in the header above. */}
        <h1 className="sr-only">Säsongen {data.breadCrumb}</h1>
        <Section title="Seriespel">
          {data.status === 200 ? (
            <LinkRows>
              {data.groups.map(({ group, name, serieId }) => {
                const shared = { params: { year, group }, search }
                return (
                  <li key={serieId} className={linkRow.row}>
                    <Link to="/seasons/$year/$group" {...shared} className={linkRow.name}>
                      {name}
                    </Link>
                    <Link
                      to="/seasons/$year/$group/tables/$table"
                      params={{ year, group, table: 'all' }}
                      search={search}
                      className={linkRow.shortcut}
                    >
                      Tabell
                    </Link>
                    <Link to="/seasons/$year/$group/games" {...shared} className={linkRow.shortcut}>
                      Matcher
                    </Link>
                  </li>
                )
              })}
            </LinkRows>
          ) : (
            <p className="text-sm font-normal">{data.message}</p>
          )}
        </Section>
        <Section title="Slutspel">
          <PlayoffLinks />
        </Section>
        {data.status === 200 && data.cups.length > 0 ? (
          <Section title="Cupspel">
            <CupRows />
          </Section>
        ) : null}
      </div>
    </div>
  )
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <h2 className="font-header text-lg font-semibold @3xl/records:text-xl">{title}</h2>
      {children}
    </section>
  )
}

export default SeasonStart
