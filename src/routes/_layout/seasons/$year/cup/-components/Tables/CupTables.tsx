import { getRouteApi } from '@tanstack/react-router'
import { SerieTable } from '@/components/Common/Tables/SerieTable'

const route = getRouteApi('/_layout/seasons/$year/cup/$competitionName/tables')

const CupTables = () => {
  const data = route.useLoaderData({
    select(match) {
      if (!match) throw new Error('Missing data in CupTables useLoaderData')

      return match.data
    },
  })

  if (data.status === 404) return null

  if (data.tableLength === 0) {
    return <p className="mt-4 text-center text-sm">Inga tabeller för denna turnering än.</p>
  }

  return (
    <div className="mt-2 mb-6 flex max-w-7xl flex-col gap-10">
      {data.tables.map((serie) => (
        <SerieTable
          key={serie.serieId}
          name={serie.serieName}
          rows={serie.tableArray}
          dividers={serie.serieStructure}
          comment={serie.comment}
          emptyText="Finns ingen tabell för denna grupp än."
        />
      ))}
    </div>
  )
}

export default CupTables
