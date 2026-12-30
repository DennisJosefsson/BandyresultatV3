import { PageMessage } from '@/components/Common/PageMessage'
import { RecordPage } from '@/components/Common/Records/RecordLayout'
import { CustomCatchBoundary } from '@/components/ErrorComponents/CustomCatchBoundary'
import type { NotFoundRouteProps } from '@tanstack/react-router'
import { createFileRoute } from '@tanstack/react-router'
import SeasonsList from './-components/SeasonsList'
import SeasonsPagination from './-components/SeasonsPagination'
import { getPaginatedSeasons } from './-functions/getPaginatedSeasons'
import { getSeasonsCount } from './-functions/getSeasonsCount'

export const Route = createFileRoute('/_layout/seasons/')({
  head: () => ({
    meta: [
      {
        title: 'Bandyresultat - Säsonger',
      },
      {
        name: 'description',
        content: 'Lista över bandysäsonger.',
      },
      {
        property: 'og:description',
        content: 'Lista över bandysäsonger.',
      },
      {
        property: 'og:title',
        content: 'Bandyresultat - Säsonger',
      },
      {
        property: 'og:type',
        content: 'website',
      },
      {
        property: 'og:url',
        content: 'https://www.bandyresultat.se/seasons',
      },
      {
        property: 'og:image',
        content:
          'https://github.com/DennisJosefsson/WebsiteImages/blob/main/bandyresultat.jpg?raw=true',
      },
    ],
  }),

  loaderDeps: ({ search: { page, women } }) => ({
    page,
    women,
  }),
  loader: async ({ deps }) => {
    const data = getPaginatedSeasons({
      data: { page: deps.page, women: deps.women },
    })
    const count = await getSeasonsCount({
      data: { women: deps.women },
    })
    if (!data || !count)
      throw new Error('Missing seasons data')
    return { count, data }
  },
  component: Seasons,
  notFoundComponent(props) {
    return <NotFound props={props} />
  },
})

function Seasons() {
  return (
    <CustomCatchBoundary id="Säsongslista">
      <div className="@container/records mt-2">
        <RecordPage title="Säsonger">
          <div className="flex flex-col gap-4">
            <SeasonsPagination />
            <SeasonsList />
            <div className="sm:hidden">
              <SeasonsPagination />
            </div>
          </div>
        </RecordPage>
      </div>
    </CustomCatchBoundary>
  )
}

function NotFound({
  props,
}: {
  props: NotFoundRouteProps
}) {
  return (
    <>
      <PageMessage>
        {typeof props.data === 'string'
          ? props.data
          : 'Du blev omdirigerad hit för att föregående länk inte finns.'}
      </PageMessage>
      <Seasons />
    </>
  )
}
