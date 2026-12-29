import type { teamlogos } from '@/db/schema'
import { editTeamLogoObject } from '@/lib/types/team'
import type { zd } from '@/lib/utils/zod'
import {
  revalidateLogic,
  useForm,
} from '@tanstack/react-form'
import { useMutation } from '@tanstack/react-query'
import {
  getRouteApi,
  useRouter,
} from '@tanstack/react-router'
import { toast } from 'sonner'
import { editTeamLogo } from '../../-functions/TeamFunctions/editTeamLogo'

type Data = Awaited<ReturnType<typeof editTeamLogo>>

const route = getRouteApi(
  '/_layout/dashboard/teamnames/logos/$teamlogoId/edit',
)

type TeamLogo = typeof teamlogos.$inferSelect

export const useEditTeamLogoForm = (teamLogo: TeamLogo) => {
  const router = useRouter()
  const navigate = route.useNavigate()
  const women = route.useSearch({ select: (s) => s.women })

  const mutation = useMutation({
    mutationFn: editTeamLogo,
    onSuccess: (data) => onMutationSuccess(data),
    onError: (error) => onMutationError(error),
  })
  const defaultValues: zd.input<typeof editTeamLogoObject> = {
    teamlogoId: teamLogo.teamlogoId,
    hasDark: Boolean(teamLogo.hasDark),
    logo: undefined,
    darkLogo: undefined,
  }
  const form = useForm({
    defaultValues,
    validationLogic: revalidateLogic(),
    validators: {
      onDynamic: editTeamLogoObject,
    },
    onSubmit: ({ value: { teamlogoId, hasDark, logo, darkLogo } }) => {
      const data = new FormData()
      data.set('teamlogoId', teamlogoId)
      data.set('hasDark', String(hasDark))
      if (logo) data.set('logo', logo)
      if (darkLogo) data.set('darkLogo', darkLogo)
      return mutation.mutateAsync({ data })
    },
  })

  const onMutationSuccess = (data: Data) => {
    if (!data) {
      toast.success('Okänt fel.')
    } else {
      toast.success(data.message)
      router.invalidate({
        filter: (r) =>
          r.routeId.startsWith('/_layout/dashboard/teamnames/'),
      })
      navigate({
        to: '/dashboard/teamnames',
        search: { women },
      })
    }
  }

  const onMutationError = (error: unknown) => {
    if (error instanceof Error) {
      toast.error(error.message)
    } else {
      toast.error('Något gick fel')
    }
  }

  return form
}
