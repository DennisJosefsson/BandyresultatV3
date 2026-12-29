export function Datum({
  children,
  className,
}: {
  children: string | number | undefined | null
  className?: string | undefined
}) {
  if (!children) {
    return <span>Saknar speldatum</span>
  }

  const date = new Date(children)
  const datum = new Intl.DateTimeFormat('sv-SE', {
    dateStyle: 'long',
  }).format(date)

  return <span className={className}>{datum}</span>
}

/** From one date to another. Breaks only between the dates. */
export function DatePeriod({
  start,
  end,
}: {
  start: string
  end: string
}) {
  return (
    <>
      <Datum className="whitespace-nowrap">{start}</Datum>
      {' – '}
      <Datum className="whitespace-nowrap">{end}</Datum>
    </>
  )
}

/** Date and time in Sweden, the same on the server and in the browser. */
export function DateTime({
  children,
  seconds = false,
  className,
}: {
  children: string | null
  seconds?: boolean
  className?: string
}) {
  if (!children) {
    return <span className={className}>Okänd tid</span>
  }

  const dateTime = new Intl.DateTimeFormat('sv-SE', {
    dateStyle: 'medium',
    timeStyle: seconds ? 'medium' : 'short',
    timeZone: 'Europe/Stockholm',
  }).format(new Date(children))

  return (
    <time dateTime={children} className={className}>
      {dateTime}
    </time>
  )
}
