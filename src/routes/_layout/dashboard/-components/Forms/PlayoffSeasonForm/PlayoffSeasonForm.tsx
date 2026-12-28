import { getRouteApi } from '@tanstack/react-router'
import { Field, FieldError, FieldGroup, FieldLabel } from '@/components/base/ui/field'
import { Checkbox } from '@/components/base/ui/checkbox'
import { usePlayoffSeasonForm } from '../../../-hooks/usePlayoffSeasonForm'
import FormPage, { backLinkClass } from '../FormPage'

const route = getRouteApi('/_layout/dashboard/season/$seasonId/playoffseason/')

const PlayoffSeasonForm = () => {
  const form = usePlayoffSeasonForm()
  const seasonId = route.useParams({
    select: (s) => s.seasonId,
  })
  const women = route.useSearch({
    select: (search) => search.women,
  })

  return (
    <FormPage
      title="Slutspelsformat"
      back={
          <route.Link
            to="/dashboard/season/$seasonId"
            params={{ seasonId }}
            search={{ women }}
            className={backLinkClass}
          >
            Säsongen
          </route.Link>
      }
      formId="playoffseasonForm"
    >
        <form
          id="playoffseasonForm"
          onSubmit={(e) => {
            e.preventDefault()
            form.handleSubmit()
          }}
        >
          <FieldGroup>
            <div className="grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-2 lg:grid-cols-4">
              <form.Field
                name="hasEight"
                children={(field) => {
                  const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid
                  return (
                    <Field data-invalid={isInvalid}>
                      <Field orientation="horizontal" data-invalid={isInvalid}>
                        <Checkbox
                          id={field.name}
                          name={field.name}
                          checked={field.state.value}
                          onCheckedChange={(checked) => field.handleChange(checked === true)}
                        />
                        <FieldLabel htmlFor={field.name} className="font-normal">
                          Åttondelsfinaler
                        </FieldLabel>
                      </Field>
                      {isInvalid && <FieldError errors={field.state.meta.errors} />}
                    </Field>
                  )
                }}
              />
              <form.Field
                name="hasQuarter"
                children={(field) => {
                  const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid
                  return (
                    <Field data-invalid={isInvalid}>
                      <Field orientation="horizontal" data-invalid={isInvalid}>
                        <Checkbox
                          id={field.name}
                          name={field.name}
                          checked={field.state.value}
                          onCheckedChange={(checked) => field.handleChange(checked === true)}
                        />
                        <FieldLabel htmlFor={field.name} className="font-normal">
                          Kvartsfinaler
                        </FieldLabel>
                      </Field>
                      {isInvalid && <FieldError errors={field.state.meta.errors} />}
                    </Field>
                  )
                }}
              />
              <form.Field
                name="playoffAsSeries"
                children={(field) => {
                  const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid
                  return (
                    <Field data-invalid={isInvalid}>
                      <Field orientation="horizontal" data-invalid={isInvalid}>
                        <Checkbox
                          id={field.name}
                          name={field.name}
                          checked={field.state.value}
                          onCheckedChange={(checked) => field.handleChange(checked === true)}
                        />
                        <FieldLabel htmlFor={field.name} className="font-normal">
                          Slutspel som serier
                        </FieldLabel>
                      </Field>
                      {isInvalid && <FieldError errors={field.state.meta.errors} />}
                    </Field>
                  )
                }}
              />
              <form.Field
                name="uefaSorting"
                children={(field) => {
                  const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid
                  return (
                    <Field data-invalid={isInvalid}>
                      <Field orientation="horizontal" data-invalid={isInvalid}>
                        <Checkbox
                          id={field.name}
                          name={field.name}
                          checked={field.state.value}
                          onCheckedChange={(checked) => field.handleChange(checked === true)}
                        />
                        <FieldLabel htmlFor={field.name} className="font-normal">
                          Uefa-sortering
                        </FieldLabel>
                      </Field>
                      {isInvalid && <FieldError errors={field.state.meta.errors} />}
                    </Field>
                  )
                }}
              />
            </div>
          </FieldGroup>
        </form>
      </FormPage>
  )
}

export default PlayoffSeasonForm
