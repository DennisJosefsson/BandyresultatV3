import { Link, useSearch } from '@tanstack/react-router'
import { ErrorPage, ErrorShell } from './ErrorPage'

/** For an unknown address within a part of the site, which still has the menu. */
const DefaultNotFound = () => {
  const women = useSearch({ from: '__root__', select: (search) => search.women })

  return (
    <ErrorPage title="Sidan finns inte">
      <p>
        Glöggen är slut och länken finns inte, dags att ta sig{' '}
        <Link to="/" search={{ women }} className="underline">
          hem
        </Link>
        . Eller hitta annat alternativ i menyn.
      </p>
    </ErrorPage>
  )
}

/** For any other unknown address. There is no menu, so it has links instead. */
export const RootNotFound = () => {
  const women = useSearch({ from: '__root__', select: (search) => search.women })
  const link = { search: { women }, className: 'underline' }

  return (
    <ErrorShell>
      <ErrorPage title="Sidan finns inte">
        <p>
          Glöggen är slut och länken finns inte, dags att ta sig{' '}
          <Link to="/" {...link}>
            hem
          </Link>
          . Eller gå till{' '}
          <Link to="/seasons" {...link}>
            säsongerna
          </Link>
          ,{' '}
          <Link to="/teams/list" {...link}>
            lagen
          </Link>{' '}
          eller{' '}
          <Link to="/search" {...link}>
            sökningen
          </Link>
          .
        </p>
      </ErrorPage>
    </ErrorShell>
  )
}

export default DefaultNotFound
