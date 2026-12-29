import { getRouteApi } from '@tanstack/react-router'
import { useStore } from '@tanstack/react-form'
import type { teamlogos } from '@/db/schema'
import { logoKey } from '@/lib/utils/logoKey'
import { clientEnv } from '@/lib/env/clientEnv'
import { Field, FieldGroup, FieldLabel } from '@/components/base/ui/field'
import { Checkbox } from '@/components/base/ui/checkbox'
import LogoFileInput from './LogoFileInput'
import FormPage, { backLinkClass } from '../FormPage'
import { useEditTeamLogoForm } from '../../../-hooks/teams/useEditTeamLogoForm'

const route = getRouteApi('/_layout/dashboard/teamnames/logos/$teamlogoId/edit')

const EditTeamLogo = ({ teamLogo }: { teamLogo: typeof teamlogos.$inferSelect }) => {
  const women = route.useSearch({ select: (s) => s.women })
  const form = useEditTeamLogoForm(teamLogo)
  const isSubmitting = useStore(form.store, (state) => state.isSubmitting)
  const hasDarkLogo = useStore(form.store, (state) => Boolean(state.values.darkLogo))

  const { logoId } = teamLogo
  const currentUrl = (dark: boolean) =>
    `${clientEnv.VITE_IMG_CDN}/${logoKey({ logoId, size: 128, dark })}`

  return (
    <FormPage
      title="Ändra logotyp"
      description={`Logo-id ${logoId}. Välj bara de bilder som ska bytas ut eller läggas till.`}
      back={
        <route.Link to="/dashboard/teamnames" search={{ women }} className={backLinkClass}>
          Lagnamn
        </route.Link>
      }
      formId="editTeamLogoForm"
      submitLabel={isSubmitting ? 'Sparar…' : undefined}
      submitDisabled={isSubmitting}
    >
      <form
        id="editTeamLogoForm"
        onSubmit={(e) => {
          e.preventDefault()
          form.handleSubmit()
        }}
      >
        <FieldGroup>
          <div className="grid grid-cols-1 items-start gap-6 text-sm sm:grid-cols-2">
            <form.Field
              name="logo"
              children={(field) => (
                <LogoFileInput
                  id={field.name}
                  label="Logotyp"
                  description="Kvadratisk PNG, minst 256x256 pixlar."
                  file={field.state.value}
                  onFileChange={field.handleChange}
                  currentUrl={currentUrl(false)}
                  themes={['light']}
                  errors={field.state.meta.errors}
                />
              )}
            />
            <form.Field
              name="darkLogo"
              children={(field) => (
                <LogoFileInput
                  id={field.name}
                  label="Mörk variant"
                  description="Visas i stället för den vanliga i mörkt tema."
                  file={field.state.value}
                  onFileChange={field.handleChange}
                  currentUrl={teamLogo.hasDark ? currentUrl(true) : undefined}
                  themes={['dark']}
                  errors={field.state.meta.errors}
                />
              )}
            />
            <form.Field
              name="hasDark"
              children={(field) => (
                <Field orientation="horizontal">
                  <Checkbox
                    id={field.name}
                    name={field.name}
                    checked={field.state.value || hasDarkLogo}
                    disabled={hasDarkLogo}
                    onCheckedChange={(checked) => field.handleChange(checked)}
                  />
                  <FieldLabel htmlFor={field.name} className="font-normal">
                    Har mörk variant
                  </FieldLabel>
                </Field>
              )}
            />
          </div>
        </FieldGroup>
      </form>
    </FormPage>
  )
}

export default EditTeamLogo
