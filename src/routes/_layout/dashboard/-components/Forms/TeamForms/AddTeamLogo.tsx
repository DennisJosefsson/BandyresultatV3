import { getRouteApi } from '@tanstack/react-router'
import { useStore } from '@tanstack/react-form'
import { FieldGroup } from '@/components/base/ui/field'
import LogoFileInput from './LogoFileInput'
import FormPage, { backLinkClass } from '../FormPage'
import { useNewTeamLogoForm } from '../../../-hooks/teams/useNewTeamLogoForm'

const route = getRouteApi('/_layout/dashboard/teamnames/logos/add')

const AddTeamLogo = ({ newLogoId }: { newLogoId: number }) => {
  const women = route.useSearch({ select: (s) => s.women })
  const form = useNewTeamLogoForm()
  const isSubmitting = useStore(form.store, (state) => state.isSubmitting)
  const hasDarkLogo = useStore(form.store, (state) => Boolean(state.values.darkLogo))

  return (
    <FormPage
      title="Ny logotyp"
      description={`Får logo-id ${newLogoId}. Alla storlekar skapas automatiskt.`}
      back={
        <route.Link to="/dashboard/teamnames" search={{ women }} className={backLinkClass}>
          Lagnamn
        </route.Link>
      }
      formId="newTeamLogoForm"
      submitLabel={isSubmitting ? 'Sparar…' : undefined}
      submitDisabled={isSubmitting}
    >
      <form
        id="newTeamLogoForm"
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
                  themes={hasDarkLogo ? ['light'] : ['light', 'dark']}
                  errors={field.state.meta.errors}
                />
              )}
            />
            <form.Field
              name="darkLogo"
              children={(field) => (
                <LogoFileInput
                  id={field.name}
                  label="Mörk variant (valfri)"
                  description="Visas i stället för den vanliga i mörkt tema."
                  file={field.state.value}
                  onFileChange={field.handleChange}
                  themes={['dark']}
                  errors={field.state.meta.errors}
                />
              )}
            />
          </div>
        </FieldGroup>
      </form>
    </FormPage>
  )
}

export default AddTeamLogo
