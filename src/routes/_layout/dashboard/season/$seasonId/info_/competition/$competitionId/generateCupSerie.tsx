import { Button } from '@/components/base/ui/button'
import {
  Field,
  FieldContent,
  FieldError,
  FieldGroup,
  FieldLegend,
  FieldSet,
} from '@/components/base/ui/field'
import { Input } from '@/components/base/ui/input'
import CustomNumberInput from '@/components/Common/CustomNumberInput'
import type { cupCategoryEnum } from '@/lib/types/serie'
import type { zd } from '@/lib/utils/zod'
import FormPage, { backLinkClass } from '@/routes/_layout/dashboard/-components/Forms/FormPage'
import { getCompetition } from '@/routes/_layout/dashboard/-functions/CompetitionFunctions/getCompetition'
import { useGenerateCupSeriesForm } from '@/routes/_layout/dashboard/-hooks/series/useGenerateCupSeriesForm'

import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute(
  '/_layout/dashboard/season/$seasonId/info_/competition/$competitionId/generateCupSerie',
)({
  loader: async ({ params }) => {
    const data = await getCompetition({
      data: { competitionId: params.competitionId },
    })

    if (!data) throw new Error('Missing competition data')

    return data
  },
  component: RouteComponent,
})

function RouteComponent() {
  const data = Route.useLoaderData()

  if (data.status === 200) {
    return <Selection competition={data.competition} />
  }

  return (
    <div className="flex flex-row mt-4">
      <span>Ingen data</span>
    </div>
  )
}

type SelectionProps = {
  competition: {
    women: boolean
    seasonId: number
    division: number
    competitionId: number
    competitionName: string
    isCup: boolean | null
  }
}

function Selection({ competition }: SelectionProps) {
  const form = useGenerateCupSeriesForm({ competition })

  const addFinal = () => {
    form.pushFieldValue('seriesArray', {
      seasonId: competition.seasonId,
      group: 'cup-final',
      serieName: 'Final',
      level: competition.division === 10 ? 1000 : 1100,
      category: 'cup-final',
      competitionId: competition.competitionId,
    })
  }

  const addBronze = () => {
    form.pushFieldValue('seriesArray', {
      seasonId: competition.seasonId,
      group: 'cup-bronze',
      serieName: 'Bronsmatch',
      level: competition.division === 10 ? 1005 : 1105,
      category: 'cup-bronze',
      competitionId: competition.competitionId,
    })
  }

  const addSemis = () => {
    const semis = [1, 2].map((grp) => {
      return {
        seasonId: competition.seasonId,
        group: `cup-S${grp}`,
        serieName: `Semifinal ${grp}`,
        level: competition.division === 10 ? 1010 : 1110,
        category: 'cup-semi' as zd.infer<
          typeof cupCategoryEnum
        >,
        competitionId: competition.competitionId,
      }
    })
    semis.forEach((arr) =>
      form.pushFieldValue('seriesArray', arr),
    )
  }

  const addTwoQuarters = () => {
    const twoquarters = [1, 2].map((grp) => {
      return {
        seasonId: competition.seasonId,
        group: `cup-Q${grp}`,
        serieName: `Kvartsfinal ${grp}`,
        level: competition.division === 10 ? 1020 : 1120,
        category: 'cup-quarter' as zd.infer<
          typeof cupCategoryEnum
        >,
        competitionId: competition.competitionId,
      }
    })
    twoquarters.forEach((arr) =>
      form.pushFieldValue('seriesArray', arr),
    )
  }

  const addFourQuarters = () => {
    const fourquarters = [1, 2, 3, 4].map((grp) => {
      return {
        seasonId: competition.seasonId,
        group: `cup-Q${grp}`,
        serieName: `Kvartsfinal ${grp}`,
        level: competition.division === 10 ? 1020 : 1120,
        category: 'cup-quarter' as zd.infer<
          typeof cupCategoryEnum
        >,
        competitionId: competition.competitionId,
      }
    })

    fourquarters.forEach((arr) =>
      form.pushFieldValue('seriesArray', arr),
    )
  }

  const addTwoEights = () => {
    const twoeights = [1, 2].map((grp) => {
      return {
        seasonId: competition.seasonId,
        group: `cup-Q${grp}`,
        serieName: `Åttondel ${grp}`,
        level: competition.division === 10 ? 1030 : 1130,
        category: 'cup-eight' as zd.infer<
          typeof cupCategoryEnum
        >,
        competitionId: competition.competitionId,
      }
    })
    twoeights.forEach((arr) =>
      form.pushFieldValue('seriesArray', arr),
    )
  }

  const addFourEights = () => {
    const foureights = [1, 2, 3, 4].map((grp) => {
      return {
        seasonId: competition.seasonId,
        group: `cup-Q${grp}`,
        serieName: `Åttondel ${grp}`,
        level: competition.division === 10 ? 1030 : 1130,
        category: 'cup-eight' as zd.infer<
          typeof cupCategoryEnum
        >,
        competitionId: competition.competitionId,
      }
    })

    foureights.forEach((arr) =>
      form.pushFieldValue('seriesArray', arr),
    )
  }

  const addPlayoffSeries = () => {
    const twoPlayoffSeries = [1, 2].map((grp) => {
      return {
        seasonId: competition.seasonId,
        group: `cup-slutspelsgrupp${grp}`,
        serieName: `Slutspelsgrupp ${grp}`,
        level: competition.division === 10 ? 1010 : 1110,
        category: 'cup-playoffseries' as zd.infer<
          typeof cupCategoryEnum
        >,
        competitionId: competition.competitionId,
      }
    })
    twoPlayoffSeries.forEach((arr) =>
      form.pushFieldValue('seriesArray', arr),
    )
  }

  const addOneRegularGroup = () => {
    form.pushFieldValue('seriesArray', {
      seasonId: competition.seasonId,
      group: `cup-group${1}`,
      serieName: `Grundserie ${1}`,
      level: competition.division === 10 ? 1050 : 1150,
      category: 'cup-regular' as zd.infer<
        typeof cupCategoryEnum
      >,
      competitionId: competition.competitionId,
    })
  }

  const addTwoRegularGroups = () => {
    const tworegularSeries = [1, 2].map((grp) => {
      return {
        seasonId: competition.seasonId,
        group: `cup-group${grp}`,
        serieName: `Grundserie ${grp}`,
        level: competition.division === 10 ? 1050 : 1150,
        category: 'cup-regular' as zd.infer<
          typeof cupCategoryEnum
        >,
        competitionId: competition.competitionId,
      }
    })
    tworegularSeries.forEach((arr) =>
      form.pushFieldValue('seriesArray', arr),
    )
  }

  return (
    <FormPage
      title={`Generera serier i ${competition.competitionName}`}
      back={
        <Route.Link
          to="/dashboard/season/$seasonId"
          params={(prev) => ({ seasonId: prev.seasonId })}
          search={(prev) => ({ women: prev.women })}
          className={backLinkClass}
        >
          Säsongen
        </Route.Link>
      }
      formId="generateSeries"
    >
      <div className="mb-6 flex flex-col gap-2">
        <p className="text-sm text-muted-foreground">Välj vilka serier som ska läggas till:</p>
        <div className="flex flex-row flex-wrap gap-2">
        <Button variant="outline" size="sm" onClick={addFinal}>Finalmatch</Button>
        <Button variant="outline" size="sm" onClick={addBronze}>Bronsmatch</Button>
        <Button variant="outline" size="sm" onClick={addSemis}>Semifinaler</Button>
        <Button variant="outline" size="sm" onClick={addTwoQuarters}>
          2 kvartsfinaler
        </Button>
        <Button variant="outline" size="sm" onClick={addFourQuarters}>
          4 kvartsfinaler
        </Button>
        <Button variant="outline" size="sm" onClick={addTwoEights}>2 åttondelar</Button>
        <Button variant="outline" size="sm" onClick={addFourEights}>
          4 åttondelar
        </Button>
        <Button variant="outline" size="sm" onClick={addPlayoffSeries}>
          2 slutspelsgrupper
        </Button>
        <Button variant="outline" size="sm" onClick={addOneRegularGroup}>
          1 grundseriegrupp
        </Button>
        <Button variant="outline" size="sm" onClick={addTwoRegularGroups}>
          2 grundseriegrupper
        </Button>
      </div>
      </div>
      <form
        id="generateSeries"
        onSubmit={(e) => {
          e.preventDefault()
          form.handleSubmit()
        }}
      >
        <FieldGroup className="min-w-2xl">
          <form.Field
            name="seriesArray"
            mode="array"
          >
            {(field) => {
              const isInvalid =
                field.state.meta.isTouched &&
                !field.state.meta.isValid
              return (
                <FieldSet className="">
                  <FieldLegend
                    variant="label"
                    className="w-full"
                  >
                    <div className="grid grid-cols-[2fr_1.5fr_10rem_7rem] items-start gap-3 w-full">
                      <span>Serienamn</span>
                      <span>Gruppkod</span>
                      <span>Nivå</span>
                      <span className="invisible">
                        Fält
                      </span>
                    </div>
                  </FieldLegend>
                  <FieldGroup className="gap-4">
                    {field.state.value.map((_, index) => {
                      return (
                        <div
                          key={`div-${index}`}
                          className="grid grid-cols-[2fr_1.5fr_10rem_7rem] items-start gap-3"
                        >
                          <form.Field
                            key={`seriesArray-serieName-${index}`}
                            name={`seriesArray[${index}].serieName`}
                            children={(subField) => {
                              const isSubFieldInvalid =
                                subField.state.meta
                                  .isTouched &&
                                !subField.state.meta.isValid

                              return (
                                <Field
                                  orientation="horizontal"
                                  data-invalid={
                                    isSubFieldInvalid
                                  }
                                  className="flex flex-row items-center justify-start"
                                >
                                  <FieldContent>
                                    <Input
                                      id={`seriesArray-serieName-${index}`}
                                      name={subField.name}
                                      value={
                                        subField.state.value
                                      }
                                      onBlur={
                                        subField.handleBlur
                                      }
                                      onChange={(e) =>
                                        subField.handleChange(
                                          e.target.value,
                                        )
                                      }
                                      aria-invalid={
                                        isSubFieldInvalid
                                      }
                                      placeholder="Serienamn"
                                    />
                                  </FieldContent>
                                </Field>
                              )
                            }}
                          />
                          <form.Field
                            key={`seriesArray-group-${index}`}
                            name={`seriesArray[${index}].group`}
                            children={(subField) => {
                              const isSubFieldInvalid =
                                subField.state.meta
                                  .isTouched &&
                                !subField.state.meta.isValid

                              return (
                                <Field
                                  orientation="horizontal"
                                  data-invalid={
                                    isSubFieldInvalid
                                  }
                                  className="flex flex-row items-center justify-start"
                                >
                                  <FieldContent>
                                    <Input
                                      id={`seriesArray-group-${index}`}
                                      name={subField.name}
                                      value={
                                        subField.state.value
                                      }
                                      onBlur={
                                        subField.handleBlur
                                      }
                                      onChange={(e) =>
                                        subField.handleChange(
                                          e.target.value,
                                        )
                                      }
                                      aria-invalid={
                                        isSubFieldInvalid
                                      }
                                      placeholder="Gruppkod"
                                    />
                                  </FieldContent>
                                </Field>
                              )
                            }}
                          />
                          <form.Field
                            key={`seriesArray-level-${index}`}
                            name={`seriesArray[${index}].level`}
                            children={(subField) => {
                              const isSubFieldInvalid =
                                subField.state.meta
                                  .isTouched &&
                                !subField.state.meta.isValid

                              return (
                                <Field
                                  orientation="horizontal"
                                  data-invalid={
                                    isSubFieldInvalid
                                  }
                                  className="flex flex-row items-center justify-start"
                                >
                                  <FieldContent>
                                    <CustomNumberInput
                                      id={`seriesArray-level-${index}`}
                                      name={subField.name}
                                      value={
                                        subField.state.value
                                      }
                                      onBlur={
                                        subField.handleBlur
                                      }
                                      onChange={(e) =>
                                        subField.handleChange(
                                          e.target
                                            .valueAsNumber,
                                        )
                                      }
                                      aria-invalid={
                                        isSubFieldInvalid
                                      }
                                      placeholder="Level"
                                      incrementer={() =>
                                        subField.setValue(
                                          subField.state
                                            .value + 1,
                                        )
                                      }
                                      decrementer={() =>
                                        subField.setValue(
                                          subField.state
                                            .value - 1,
                                        )
                                      }
                                      error={{
                                        hasErrorField: true,
                                        errorBoolean:
                                          isSubFieldInvalid,
                                        errors:
                                          subField.state
                                            .meta.errors,
                                      }}
                                    />
                                  </FieldContent>
                                </Field>
                              )
                            }}
                          />
                          <Button
                            className="w-full"
                            variant="outline"
                            onClick={() =>
                              field.removeValue(index)
                            }
                          >
                            Ta bort
                          </Button>
                        </div>
                      )
                    })}
                  </FieldGroup>
                  {isInvalid && (
                    <FieldError
                      errors={field.state.meta.errors}
                    />
                  )}
                </FieldSet>
              )
            }}
          </form.Field>
        </FieldGroup>
      </form>
    </FormPage>
  )
}
