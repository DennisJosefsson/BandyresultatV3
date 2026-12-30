import { Link, useLoaderData, useParams, useSearch } from '@tanstack/react-router'
import { LinkRows, linkRow } from './PageCard'

/** The cups of a season, with shortcuts to their pages. */
const CupRows = () => {
  const data = useLoaderData({ from: '/_layout/seasons/$year' })
  const year = useParams({ from: '/_layout/seasons/$year', select: (params) => params.year })
  const search = useSearch({ from: '__root__', select: ({ women }) => ({ women }) })

  if (data.status !== 200) return null
  return (
    <LinkRows>
      {data.cups.map(({ competitionId, competitionName }) => {
        const shared = { params: { year, competitionName }, search }
        return (
          <li key={competitionId} className={linkRow.row}>
            <Link to="/seasons/$year/cup/$competitionName" {...shared} className={linkRow.name}>
              {competitionName}
            </Link>
            <Link
              to="/seasons/$year/cup/$competitionName/games"
              {...shared}
              className={linkRow.shortcut}
            >
              Matcher
            </Link>
            <Link
              to="/seasons/$year/cup/$competitionName/playoff"
              {...shared}
              className={linkRow.shortcut}
            >
              Slutspel
            </Link>
          </li>
        )
      })}
    </LinkRows>
  )
}

export default CupRows
