import type { SearchForm } from '@/lib/types/search'
import { Input } from '@/components/base/ui/input'
import { Checkbox } from '@/components/base/ui/checkbox'
import type { TeamOption } from './TeamField'
import { TeamField } from './TeamField'
import { categories, genders, limits, operators, orders, outcomes, venues } from './options'
import {
  Field,
  FormSection,
  GoalField,
  SegmentField,
  SelectField,
  inputStyles,
  labelStyles,
} from './fields'
import { defaults, formatSeason } from '../-functions/searchForm'

type SearchFieldsProps = {
  form: SearchForm
  errors: Partial<Record<string, string>>
  teams: Array<TeamOption>
  seasons: { firstSeason: number; lastSeason: number }
  onChange: (changes: SearchForm) => void
}

const allCategories = categories.map(({ value }) => value)

export function SearchFields({ form, errors, teams, seasons, onChange }: SearchFieldsProps) {
  const gender = form.selectedGender ?? 'all'
  const team = teams.find(({ value }) => value === form.teamId)
  const chosenCategories = form.categoryArray ?? allCategories
  const firstSeason = form.startSeason ?? seasons.firstSeason
  const lastSeason = form.endSeason ?? seasons.lastSeason

  const seasonOptions = Array.from(
    { length: seasons.lastSeason - seasons.firstSeason + 1 },
    (_, index) => seasons.lastSeason - index,
  ).map((year) => ({ value: year, label: formatSeason(year) }))

  return (
    <>
      <div className="flex flex-col gap-4">
        <SegmentField
          label="Herrar eller damer"
          options={genders}
          value={gender}
          onChange={(selectedGender) =>
            onChange({
              selectedGender,
              ...(team && selectedGender !== 'all' && team.women !== (selectedGender === 'women')
                ? { teamId: undefined, opponentId: undefined }
                : {}),
            })
          }
        />
        <TeamField
          id="teamId"
          label="Lag"
          placeholder="Alla lag"
          teams={teams.filter(({ women }) => gender === 'all' || women === (gender === 'women'))}
          value={form.teamId}
          error={errors.teamId}
          onChange={(next) =>
            onChange({
              teamId: next?.value,
              ...(next && next.women === team?.women && next.value !== form.opponentId
                ? {}
                : { opponentId: undefined }),
            })
          }
        />
        <TeamField
          id="opponentId"
          label="Motståndare"
          placeholder={team ? 'Alla motståndare' : 'Välj ett lag först'}
          teams={teams.filter(({ value, women }) => women === team?.women && value !== team.value)}
          value={form.opponentId}
          disabled={!team}
          error={errors.opponentId}
          onChange={(next) => onChange({ opponentId: next?.value })}
        />
        <SegmentField
          label="Hemma eller borta"
          options={venues}
          value={form.homeGame ?? 'all'}
          onChange={(homeGame) => onChange({ homeGame })}
        />
      </div>

      <FormSection title="Resultat">
        <SegmentField
          label="Utgång"
          options={outcomes}
          value={form.gameResult ?? 'all'}
          onChange={(gameResult) => onChange({ gameResult })}
        />
        <Field
          id="result"
          label="Slutresultat"
          hint={team ? 'Det valda lagets mål först.' : 'Hemmalagets mål först.'}
          error={errors.result}
        >
          <Input
            id="result"
            value={form.result ?? ''}
            placeholder="T.ex. 5-3"
            autoComplete="off"
            aria-invalid={errors.result ? true : undefined}
            aria-describedby="result-message"
            onChange={(event) => onChange({ result: event.target.value })}
            className={inputStyles}
          />
        </Field>
        <GoalField
          id="goalsScored"
          label="Gjorda mål"
          operators={operators}
          operator={form.goalsScoredOperator ?? defaults.goalsScoredOperator}
          value={form.goalsScored}
          error={errors.goalsScored}
          min={0}
          onOperatorChange={(goalsScoredOperator) => onChange({ goalsScoredOperator })}
          onChange={(goalsScored) => onChange({ goalsScored })}
        />
        <GoalField
          id="goalsConceded"
          label="Insläppta mål"
          operators={operators}
          operator={form.goalsConcededOperator ?? defaults.goalsConcededOperator}
          value={form.goalsConceded}
          error={errors.goalsConceded}
          min={0}
          onOperatorChange={(goalsConcededOperator) => onChange({ goalsConcededOperator })}
          onChange={(goalsConceded) => onChange({ goalsConceded })}
        />
        <GoalField
          id="goalDiff"
          label="Målskillnad"
          operators={operators}
          operator={form.goalDiffOperator ?? defaults.goalDiffOperator}
          value={form.goalDiff}
          error={errors.goalDiff}
          onOperatorChange={(goalDiffOperator) => onChange({ goalDiffOperator })}
          onChange={(goalDiff) => onChange({ goalDiff })}
        />
      </FormSection>

      <FormSection title="Tid">
        <div className="grid grid-cols-2 gap-2">
          <Field id="startSeason" label="Från säsong" error={errors.startSeason}>
            <SelectField
              id="startSeason"
              options={seasonOptions.filter(({ value }) => value <= lastSeason)}
              value={firstSeason}
              onChange={(year) =>
                onChange({ startSeason: year === seasons.firstSeason ? undefined : year })
              }
            />
          </Field>
          <Field id="endSeason" label="Till säsong" error={errors.endSeason}>
            <SelectField
              id="endSeason"
              options={seasonOptions.filter(({ value }) => value >= firstSeason)}
              value={lastSeason}
              onChange={(year) =>
                onChange({ endSeason: year === seasons.lastSeason ? undefined : year })
              }
            />
          </Field>
        </div>
        <Field id="inputDate" label="Datum" hint="Dag och månad." error={errors.inputDate}>
          <Input
            id="inputDate"
            value={form.inputDate ?? ''}
            placeholder="T.ex. 26/12"
            autoComplete="off"
            aria-invalid={errors.inputDate ? true : undefined}
            aria-describedby="inputDate-message"
            onChange={(event) => onChange({ inputDate: event.target.value })}
            className={inputStyles}
          />
        </Field>
      </FormSection>

      <FormSection title="Typ av match">
        <div className="grid grid-cols-1 gap-x-3 @3xs/records:grid-cols-2">
          {categories.map(({ value, label }) => {
            const checked = chosenCategories.includes(value)
            return (
              <label key={value} className={`${labelStyles} flex items-center gap-2.5 py-1.5`}>
                <Checkbox
                  checked={checked}
                  // At least one is needed.
                  disabled={checked && chosenCategories.length === 1}
                  onCheckedChange={() =>
                    onChange({
                      categoryArray: allCategories.filter((category) =>
                        category === value ? !checked : chosenCategories.includes(category),
                      ),
                    })
                  }
                />
                {label}
              </label>
            )
          })}
        </div>
      </FormSection>

      <FormSection title="Visning">
        <div className="grid grid-cols-[minmax(0,1fr)_4.5rem] gap-2">
          <Field id="order" label="Sortering">
            <SelectField
              id="order"
              options={orders}
              value={`${form.orderVar ?? defaults.orderVar}-${form.order ?? defaults.order}`}
              onChange={(next) => {
                const [orderVar, order] = next.split('-')
                onChange({ orderVar, order } as Pick<SearchForm, 'orderVar' | 'order'>)
              }}
            />
          </Field>
          <Field id="limit" label="Antal">
            <SelectField
              id="limit"
              options={limits}
              value={form.limit ?? defaults.limit}
              onChange={(limit) => onChange({ limit })}
            />
          </Field>
        </div>
      </FormSection>
    </>
  )
}
