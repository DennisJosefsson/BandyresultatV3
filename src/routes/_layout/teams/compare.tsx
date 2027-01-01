import { ErrorPage } from '@/components/ErrorComponents/ErrorPage'
import { RecordPage } from '@/components/Common/Records/RecordLayout'
import { CustomCatchBoundary } from '@/components/ErrorComponents/CustomCatchBoundary'
import Loading from '@/components/Loading/Loading'
import {
  Await,
  createFileRoute,
} from '@tanstack/react-router'
import Compare from './-components/Compare/Compare'
import CompareActions from './-components/Compare/CompareActions'
import { getCompareTeams } from './-functions/compare'
import { getCompareMeta } from './-functions/getCompareMeta'

export const Route = createFileRoute(
  '/_layout/teams/compare',
)({
  loaderDeps: ({ search: searchDeps }) => searchDeps,
  loader: async ({ deps }) => {
    const data = getCompareTeams({ data: deps })
    // The page handles this error. Without a handler here, it would be
    // unhandled if it came before the metadata.
    data.catch(() => {})
    const compareMeta = await getCompareMeta({ data: deps })
    if (!compareMeta)
      throw new Error('Missing data')

    return { data, compareMeta }
  },
  component: RouteComponent,
  errorComponent: ({ error }) => (
    <ErrorComponent error={error} />
  ),

  pendingComponent: () => <Loading page="compare" />,

  staticData: {
    breadcrumb: (match) =>
      match.loaderData?.compareMeta.breadCrumb ?? 'Möten',
  },
  head: ({ loaderData }) => ({
    meta: [
      {
        title:
          loaderData?.compareMeta.meta.title ??
          'Bandyresultat - Inbördes möten: Fel',
      },
      {
        name: 'description',
        content:
          loaderData?.compareMeta.meta.description ??
          'Bandyresultat - Inbördes möten: Fel',
      },
      {
        property: 'og:description',
        content:
          loaderData?.compareMeta.meta.description ??
          'Bandyresultat - Inbördes möten: Fel',
      },
      {
        property: 'og:title',
        content:
          loaderData?.compareMeta.meta.title ??
          'Bandyresultat - Inbördes möten: Fel',
      },
      {
        property: 'og:type',
        content: 'website',
      },
      {
        property: 'og:url',
        content:
          loaderData?.compareMeta.meta.url ??
          'https://bandyresultat.se/',
      },
      {
        property: 'og:image',
        content:
          'https://github.com/DennisJosefsson/WebsiteImages/blob/main/bandyresultat.jpg?raw=true',
      },
    ],
  }),
})

function RouteComponent() {
  const promiseData = Route.useLoaderData({
    select: (s) => s.data,
  })

  return (
    <Await promise={promiseData}>
      {(data) => {
        if (!data) return null
        if (data.status === 400 || data.status === 404) {
          return (
            <div className="@container/records">
              <RecordPage
                title="Inbördes möten"
                actions={<CompareActions />}
              >
                <p className="text-sm">{data.message}</p>
              </RecordPage>
            </div>
          )
        }
        return (
          <CustomCatchBoundary id="compare">
            <Compare {...data} />
          </CustomCatchBoundary>
        )
      }}
    </Await>
  )
}

function ErrorComponent({ error }: { error: unknown }) {
  return (
    <ErrorPage title="Jämförelsen kunde inte visas">
      <p>
        {error instanceof Error
          ? error.message
          : 'Något gick tyvärr fel.'}
      </p>
    </ErrorPage>
  )
}
