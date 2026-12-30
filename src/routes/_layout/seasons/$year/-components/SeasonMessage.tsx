import { Link, useLoaderData } from '@tanstack/react-router'
import { PageMessage } from '@/components/Common/PageMessage'
import { LinkRows } from './StartPages/PageCard'

/** Why a page of the season is empty, with other series when this one is unknown. */
const SeasonMessage = ({ message }: { message: string }) => {
  const data = useLoaderData({ from: '/_layout/seasons/$year' })
  const groups = data.status === 200 && message.includes('Välj en ny i listan') ? data.groups : []

  return (
    <div className="@container/records">
      <PageMessage>{message}</PageMessage>
      {groups.length > 0 ? (
        <LinkRows>
          {groups.map(({ group, name, serieId }) => (
            <li key={serieId}>
              <Link
                to="."
                params={(prev) => ({ ...prev, group })}
                search={(prev) => ({ women: prev.women })}
                className="block border bg-card px-3 py-2.5 text-sm font-semibold outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
              >
                {name}
              </Link>
            </li>
          ))}
        </LinkRows>
      ) : null}
    </div>
  )
}

export default SeasonMessage
