import { getRouteApi } from '@tanstack/react-router'
import { ResultTable } from '@/components/Common/Records/ResultTable'
import { toCategoryGroups } from '@/components/Common/Records/categoryGroups'

const route = getRouteApi('/_layout/teams/$teamId/tables/')

const TeamTable = () => {
  const data = route.useLoaderData()
  if (data.status === 404) {
    return <p className="mt-4 text-center text-sm font-semibold">{data.message}</p>
  }

  return (
    <div className="@container/records mt-5 sm:mt-4">
      <section className="max-w-7xl pb-10">
        <h2 className="mb-4 font-header text-lg font-semibold @3xl/records:text-xl">
          Tabell per division och serie
        </h2>
        <ResultTable groups={toCategoryGroups(data.tables)} />
      </section>
    </div>
  )
}

export default TeamTable
