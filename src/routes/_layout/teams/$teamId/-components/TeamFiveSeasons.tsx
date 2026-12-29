import { getRouteApi } from '@tanstack/react-router'
import { ResultTable } from '@/components/Common/Records/ResultTable'

const route = getRouteApi('/_layout/teams/$teamId/latest/')

const TeamFiveSeasonsTables = () => {
  const data = route.useLoaderData()
  if (data.status === 404) {
    return <p className="mt-4 text-center text-sm font-semibold">{data.message}</p>
  }

  return (
    <div className="@container/records mt-5 sm:mt-4">
      <div className="flex max-w-7xl flex-col gap-10 pb-10">
        {data.fiveSeasons.map(({ season, competitions }) => (
          <section key={season}>
            <h2 className="mb-4 font-header text-lg font-semibold @3xl/records:text-xl">
              {season}
            </h2>
            <ResultTable
              groups={competitions.map(({ competitionName, tables }) => ({
                key: competitionName,
                title: competitionName,
                rows: tables.map((table) => ({
                  key: table.group,
                  name: table.serie.serieName,
                  numbers: table,
                })),
              }))}
            />
          </section>
        ))}
      </div>
    </div>
  )
}

export default TeamFiveSeasonsTables
