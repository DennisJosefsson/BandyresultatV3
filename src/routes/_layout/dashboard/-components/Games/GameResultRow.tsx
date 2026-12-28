import { useState } from 'react'
import { ChevronDownIcon } from 'lucide-react'
import { useStore } from '@tanstack/react-form'
import { cn } from '@/lib/utils/utils'
import { getToday } from '@/lib/utils/getToday'
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from '@/components/base/ui/input-group'
import { Input } from '@/components/base/ui/input'
import { Field, FieldError, FieldLabel } from '@/components/base/ui/field'
import { Checkbox } from '@/components/base/ui/checkbox'
import { Button } from '@/components/base/ui/button'
import type { useInlineEditGameArrayForm } from '../../-hooks/games/useInlineEditGameArrayForm'
import type { ResultRow, UnplayedGame } from '../../-functions/GameFunctions/resultRows'

export const gameRowGrid =
  'grid grid-cols-2 items-start gap-x-4 gap-y-2 px-4 md:grid-cols-[minmax(0,1fr)_7rem_7rem_minmax(0,16rem)]'

type GameResultRowProps = {
  form: ReturnType<typeof useInlineEditGameArrayForm>
  game: UnplayedGame
  index: number
}

const describeDetails = (row: ResultRow, date: string) =>
  [
    row.otResult || row.extraTime ? `Övertid ${row.otResult}`.trim() : null,
    row.penalties ? 'Straffar' : null,
    row.neutral ? 'Neutral plan' : null,
    row.date !== date ? `Datum ${row.date}` : null,
  ]
    .filter((detail) => detail !== null)
    .join(', ')

const GameResultRow = ({ form, game, index }: GameResultRowProps) => {
  const [isOpen, setIsOpen] = useState(false)
  // Fields that are removed forget their errors, so opened details stay.
  const [wasOpened, setWasOpened] = useState(false)
  const details = useStore(form.store, (state) =>
    describeDetails(state.values.gameArray[index], game.date),
  )
  const hasDetailErrors = useStore(form.store, (state) =>
    (['date', 'otResult'] as const).some(
      (field) => (state.fieldMeta[`gameArray[${index}].${field}`]?.errors.length ?? 0) > 0,
    ),
  )
  // An error must never be hidden.
  const showDetails = isOpen || hasDetailErrors

  const matchup = `${game.home.casualName} – ${game.away.casualName}`
  const detailsId = `details-${game.gameId}`

  return (
    <div className="border-t py-2.5">
      <div className={gameRowGrid}>
        <div className="col-span-2 md:col-span-1">
          <span className="block font-medium">{matchup}</span>
          <span className="block text-xs text-muted-foreground">
            {game.serieName}, {game.women ? 'damer' : 'herrar'}
          </span>
        </div>
        <form.Field name={`gameArray[${index}].result`}>
          {(field) => (
            <Field data-invalid={field.state.meta.errors.length > 0}>
              <FieldLabel htmlFor={field.name} className="md:sr-only">
                Resultat<span className="sr-only"> {matchup}</span>
              </FieldLabel>
              <Input
                id={field.name}
                name={field.name}
                value={field.state.value}
                onBlur={field.handleBlur}
                onChange={(e) => field.handleChange(e.target.value)}
                aria-invalid={field.state.meta.errors.length > 0}
                placeholder="x-x"
                autoComplete="off"
                className="tabular-nums"
              />
              <FieldError errors={field.state.meta.errors} />
            </Field>
          )}
        </form.Field>
        <form.Field name={`gameArray[${index}].halftimeResult`}>
          {(field) => (
            <Field data-invalid={field.state.meta.errors.length > 0}>
              <FieldLabel htmlFor={field.name} className="md:sr-only">
                Halvtid<span className="sr-only"> {matchup}</span>
              </FieldLabel>
              <Input
                id={field.name}
                name={field.name}
                value={field.state.value}
                onBlur={field.handleBlur}
                onChange={(e) => field.handleChange(e.target.value)}
                aria-invalid={field.state.meta.errors.length > 0}
                placeholder="x-x"
                autoComplete="off"
                className="tabular-nums"
              />
              <FieldError errors={field.state.meta.errors} />
            </Field>
          )}
        </form.Field>
        <Button
          variant="ghost"
          size="lg"
          aria-expanded={showDetails}
          aria-controls={detailsId}
          aria-label={`Övertid, straffar, plan och datum för ${matchup}`}
          onClick={() => {
            setIsOpen(!showDetails)
            setWasOpened(true)
          }}
          className="col-span-2 w-full justify-between md:col-span-1"
        >
          <span className={cn('truncate', !details && 'font-normal text-muted-foreground')}>
            {details || 'Ordinarie tid'}
          </span>
          <ChevronDownIcon className={cn('transition-transform', showDetails && 'rotate-180')} />
        </Button>
      </div>
      <div id={detailsId} hidden={!showDetails}>
        {wasOpened ? <GameDetails form={form} index={index} /> : null}
      </div>
    </div>
  )
}

export default GameResultRow

const checkboxes = [
  { name: 'extraTime', label: 'Övertid' },
  { name: 'penalties', label: 'Straffar' },
  { name: 'neutral', label: 'Neutral plan' },
] as const

function GameDetails({ form, index }: Pick<GameResultRowProps, 'form' | 'index'>) {
  return (
    <div className="mx-4 mt-3 grid grid-cols-1 gap-x-8 gap-y-5 bg-muted/50 p-4 sm:grid-cols-2 lg:grid-cols-4">
      <form.Field name={`gameArray[${index}].otResult`}>
        {(field) => (
          <Field data-invalid={field.state.meta.errors.length > 0}>
            <FieldLabel htmlFor={field.name}>Resultat efter övertid</FieldLabel>
            <Input
              id={field.name}
              name={field.name}
              value={field.state.value}
              onBlur={field.handleBlur}
              onChange={(e) => field.handleChange(e.target.value)}
              aria-invalid={field.state.meta.errors.length > 0}
              placeholder="x-x"
              autoComplete="off"
              className="tabular-nums"
            />
            <FieldError errors={field.state.meta.errors} />
          </Field>
        )}
      </form.Field>
      <form.Field name={`gameArray[${index}].date`}>
        {(field) => (
          <Field data-invalid={field.state.meta.errors.length > 0}>
            <FieldLabel htmlFor={field.name}>Datum</FieldLabel>
            <InputGroup className="h-8">
              <InputGroupInput
                id={field.name}
                name={field.name}
                value={field.state.value}
                onBlur={field.handleBlur}
                onChange={(e) => field.handleChange(e.target.value)}
                aria-invalid={field.state.meta.errors.length > 0}
                placeholder="2026-12-26"
                autoComplete="off"
                className="tabular-nums"
              />
              <InputGroupAddon align="inline-end">
                <InputGroupButton
                  variant="secondary"
                  onClick={() => field.handleChange(getToday())}
                >
                  Idag
                </InputGroupButton>
              </InputGroupAddon>
            </InputGroup>
            <FieldError errors={field.state.meta.errors} />
          </Field>
        )}
      </form.Field>
      <fieldset className="flex flex-col gap-2 sm:col-span-2">
        <legend className="mb-2 text-xs/snug">Avgörande och plan</legend>
        <div className="flex min-h-8 flex-row flex-wrap items-center gap-x-8 gap-y-3">
          {checkboxes.map(({ name, label }) => (
            <form.Field key={name} name={`gameArray[${index}].${name}`}>
              {(field) => (
                <div className="flex flex-row items-center gap-2.5">
                  <Checkbox
                    id={field.name}
                    name={field.name}
                    checked={field.state.value}
                    onCheckedChange={(checked) => field.handleChange(checked === true)}
                    className="size-4"
                  />
                  <FieldLabel htmlFor={field.name} className="text-sm font-normal">
                    {label}
                  </FieldLabel>
                </div>
              )}
            </form.Field>
          ))}
        </div>
      </fieldset>
    </div>
  )
}
