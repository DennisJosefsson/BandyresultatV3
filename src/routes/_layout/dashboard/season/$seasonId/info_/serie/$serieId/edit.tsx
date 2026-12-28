import Loading from '@/components/Loading/Loading'
import { zd } from '@/lib/utils/zod'
import SeriePage from '@/routes/_layout/dashboard/-components/Serie/SeriePage'
import { getSerieForEdit } from '@/routes/_layout/dashboard/-functions/SerieFunctions/getSerieForEdit'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute(
  '/_layout/dashboard/season/$seasonId/info_/serie/$serieId/edit',
)({
  validateSearch: zd.object({
    form: zd.enum(['serie', 'cup']),
  }),
  loader: async ({ params }) => {
    const data = await getSerieForEdit({
      data: {
        seasonId: params.seasonId,
        serieId: params.serieId,
      },
    })
    if (!data) throw new Error('Missing data')

    return data
  },
  // A form that has been touched keeps its values when it gets new defaults, so
  // the forms on this page must be built anew for every serie.
  remountDeps: ({ params }) => ({ serieId: params.serieId }),
  component: SeriePage,
  pendingComponent: () => <Loading page="default" />,
})
