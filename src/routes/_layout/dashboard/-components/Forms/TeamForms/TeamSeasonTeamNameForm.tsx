import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '@/components/base/ui/field'
import CustomNumberInput from '@/components/Common/CustomNumberInput'
import { useStore } from '@tanstack/react-form'
import { getRouteApi } from '@tanstack/react-router'
import { useTeamName } from '../../../-hooks/teams/useGetTeamName'
import { useTeamSeasonTeamNameForm } from '../../../-hooks/teams/useTeamSeasonTeamNameForm'
import FormPage, { backLinkClass } from '../FormPage'

const route = getRouteApi('/_layout/dashboard/team/$teamId')

const TeamSeasonTeamNameForm = () => {
  const women = route.useSearch({ select: (s) => s.women })

  const form = useTeamSeasonTeamNameForm()

  const teamnameId = useStore(
    form.store,
    (state) => state.values.teamnameId,
  )

  const { data: teamName } = useTeamName(teamnameId)

  return (
    <FormPage
      title="Ändra säsongsnamn"
      back={
          <route.Link to="/dashboard/team/$teamId" params={(prev) => ({ teamId: prev.teamId })} search={{ women }} className={backLinkClass}>
            Laget
          </route.Link>
      }
      formId="teamSeasonTeamNameForm"
      description={
        teamName
          ? `${teamName.name}, ${teamName.casualName}, ${teamName.shortName}, logo ${teamName.logoId ?? 'saknas'}`
          : 'Det finns inget lagnamn med det id:t.'
      }
    >
        <form
          id="teamSeasonTeamNameForm"
          onSubmit={(e) => {
            e.preventDefault()
            form.handleSubmit()
          }}
        >
          <FieldGroup>
            <div className="grid grid-cols-1 items-start gap-x-6 gap-y-5 sm:grid-cols-3">
              <form.Field
                name="teamnameId"
                children={(field) => {
                  const isInvalid =
                    field.state.meta.isTouched &&
                    !field.state.meta.isValid
                  return (
                    <Field data-invalid={isInvalid}>
                      <FieldLabel htmlFor={field.name}>
                        Lagnamn-id
                      </FieldLabel>
                      <div className="flex flex-row justify-between items-center">
                        <div>
                          <CustomNumberInput
                            inputGroupClassName="w-60"
                            id={field.name}
                            name={field.name}
                            value={
                              field.state.value ?? undefined
                            }
                            onBlur={field.handleBlur}
                            onChange={(e) =>
                              field.handleChange(
                                e.target.valueAsNumber,
                              )
                            }
                            aria-invalid={isInvalid}
                            placeholder="Position"
                            incrementer={() => {
                              if (
                                field.state.value ===
                                undefined
                              ) {
                                return 1
                              }
                              field.setValue(
                                field.state.value + 1,
                              )
                            }}
                            decrementer={() => {
                              if (
                                field.state.value ===
                                undefined
                              ) {
                                return
                              }
                              field.setValue(
                                field.state.value - 1,
                              )
                            }}
                            resetter={() =>
                              field.setValue(0)
                            }
                            error={{
                              hasErrorField: true,
                              errorBoolean: isInvalid,
                              errors:
                                field.state.meta.errors,
                            }}
                          />
                          {isInvalid && (
                            <FieldError
                              errors={
                                field.state.meta.errors
                              }
                            />
                          )}
                        </div>
                      </div>
                    </Field>
                  )
                }}
              />
              <form.Field
                name="firstSeason"
                children={(field) => {
                  const isInvalid =
                    field.state.meta.isTouched &&
                    !field.state.meta.isValid
                  return (
                    <Field data-invalid={isInvalid}>
                      <FieldLabel htmlFor={field.name}>
                        Första säsong
                      </FieldLabel>
                      <div className="flex flex-row justify-between items-center">
                        <div>
                          <CustomNumberInput
                            inputGroupClassName="w-60"
                            id={field.name}
                            name={field.name}
                            value={
                              field.state.value ?? undefined
                            }
                            onBlur={field.handleBlur}
                            onChange={(e) =>
                              field.handleChange(
                                e.target.valueAsNumber,
                              )
                            }
                            aria-invalid={isInvalid}
                            placeholder="Position"
                            incrementer={() => {
                              if (
                                field.state.value ===
                                undefined
                              ) {
                                return 1
                              }
                              field.setValue(
                                field.state.value + 1,
                              )
                            }}
                            decrementer={() => {
                              if (
                                field.state.value ===
                                undefined
                              ) {
                                return
                              }
                              field.setValue(
                                field.state.value - 1,
                              )
                            }}
                            resetter={() =>
                              field.setValue(0)
                            }
                            error={{
                              hasErrorField: true,
                              errorBoolean: isInvalid,
                              errors:
                                field.state.meta.errors,
                            }}
                          />
                          {isInvalid && (
                            <FieldError
                              errors={
                                field.state.meta.errors
                              }
                            />
                          )}
                        </div>
                      </div>
                    </Field>
                  )
                }}
              />
              <form.Field
                name="lastSeason"
                children={(field) => {
                  const isInvalid =
                    field.state.meta.isTouched &&
                    !field.state.meta.isValid
                  return (
                    <Field data-invalid={isInvalid}>
                      <FieldLabel htmlFor={field.name}>
                        Sista säsong
                      </FieldLabel>
                      <div className="flex flex-row justify-between items-center">
                        <div>
                          <CustomNumberInput
                            inputGroupClassName="w-60"
                            id={field.name}
                            name={field.name}
                            value={
                              field.state.value ?? undefined
                            }
                            onBlur={field.handleBlur}
                            onChange={(e) =>
                              field.handleChange(
                                e.target.valueAsNumber,
                              )
                            }
                            aria-invalid={isInvalid}
                            placeholder="Position"
                            incrementer={() => {
                              if (
                                field.state.value ===
                                undefined
                              ) {
                                return 1
                              }
                              field.setValue(
                                field.state.value + 1,
                              )
                            }}
                            decrementer={() => {
                              if (
                                field.state.value ===
                                undefined
                              ) {
                                return
                              }
                              field.setValue(
                                field.state.value - 1,
                              )
                            }}
                            resetter={() =>
                              field.setValue(0)
                            }
                            error={{
                              hasErrorField: true,
                              errorBoolean: isInvalid,
                              errors:
                                field.state.meta.errors,
                            }}
                          />
                          {isInvalid && (
                            <FieldError
                              errors={
                                field.state.meta.errors
                              }
                            />
                          )}
                        </div>
                      </div>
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

export default TeamSeasonTeamNameForm
