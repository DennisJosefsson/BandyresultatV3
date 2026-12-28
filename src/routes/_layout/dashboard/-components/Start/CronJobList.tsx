import { CheckIcon, MinusIcon, XIcon } from 'lucide-react'
import { cn } from '@/lib/utils/utils'
import { DateTime } from '@/components/Common/Date'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/base/ui/table'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/base/ui/card'
import type { CronJob } from '../../-functions/CronJobFunctions/cronJobs'

const formatSeconds = (seconds: number | null) =>
  seconds === null
    ? '–'
    : `${seconds.toLocaleString('sv-SE', { minimumFractionDigits: 1, maximumFractionDigits: 1 })} s`

const CronJobList = ({ jobs }: { jobs: Array<CronJob> }) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base font-semibold">Cronjobb</CardTitle>
      </CardHeader>
      <CardContent>
        {jobs.length === 0 ? (
          <p className="py-4 text-center text-sm text-muted-foreground">Inga aktiva cronjobb.</p>
        ) : (
          <Table className="table-fixed text-xs sm:text-sm">
            <TableHeader>
              <TableRow className="text-xs hover:bg-transparent">
                <TableHead className="w-8 text-muted-foreground md:w-32">
                  <span className="sr-only md:not-sr-only">Status</span>
                </TableHead>
                <TableHead className="text-muted-foreground">Jobb</TableHead>
                <TableHead className="w-32 text-right text-muted-foreground sm:w-40">
                  Senast
                </TableHead>
                <TableHead className="w-16 text-right text-muted-foreground sm:w-20">Tid</TableHead>
                <TableHead className="hidden w-20 text-right text-muted-foreground sm:table-cell">
                  Snitt
                </TableHead>
                <TableHead className="hidden w-40 pl-6 text-muted-foreground lg:table-cell">
                  Mot snitt
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {jobs.map((job) => (
                <CronJobRow key={job.jobId} job={job} />
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  )
}

export default CronJobList

function CronJobRow({ job }: { job: CronJob }) {
  const failed = job.status === 'failed'

  return (
    <TableRow className={cn(failed && 'bg-destructive/10 hover:bg-destructive/15')}>
      <TableCell>
        <Status status={job.status} />
      </TableCell>
      <TableCell>
        <span
          className="block wrap-anywhere whitespace-normal sm:truncate"
          title={job.jobName ?? undefined}
        >
          {job.jobName ?? `Jobb ${job.jobId}`}
        </span>
        {failed && job.returnMessage ? (
          <span className="block truncate text-xs text-destructive" title={job.returnMessage}>
            {job.returnMessage}
          </span>
        ) : null}
      </TableCell>
      <TableCell className="text-right tabular-nums">
        {job.startedAt ? <DateTime>{job.startedAt}</DateTime> : '–'}
      </TableCell>
      <TableCell className="text-right tabular-nums">
        {failed ? '–' : formatSeconds(job.duration)}
      </TableCell>
      <TableCell className="hidden text-right text-muted-foreground tabular-nums sm:table-cell">
        {formatSeconds(job.averageDuration)}
      </TableCell>
      <TableCell className="hidden pl-6 lg:table-cell">
        {!failed && job.duration !== null && job.averageDuration ? (
          <DurationBar ratio={job.duration / job.averageDuration} />
        ) : null}
      </TableCell>
    </TableRow>
  )
}

function Status({ status }: { status: string | null }) {
  const { label, Icon, className } =
    status === 'succeeded'
      ? { label: 'Klar', Icon: CheckIcon, className: 'text-green-700 dark:text-green-500' }
      : status === 'failed'
        ? { label: 'Misslyckades', Icon: XIcon, className: 'text-destructive' }
        : {
            label: status === null ? 'Inte körd' : 'Pågår',
            Icon: MinusIcon,
            className: 'text-muted-foreground',
          }

  return (
    <span className="flex flex-row items-center gap-1.5">
      <Icon className={cn('size-4 shrink-0', className)} aria-hidden="true" />
      <span className={cn('sr-only md:not-sr-only', status === 'failed' && className)}>
        {label}
      </span>
    </span>
  )
}

/** The line in the middle is the average. The bar is full at twice the average. */
function DurationBar({ ratio }: { ratio: number }) {
  const label = `${Math.round(ratio * 100)} % av snittet`

  return (
    <div role="img" aria-label={label} title={label} className="relative h-2 bg-muted">
      <div
        className="absolute inset-y-0 left-0 bg-muted-foreground"
        style={{ width: `${Math.min(ratio * 50, 100)}%` }}
      />
      <div className="absolute -inset-y-1 left-1/2 w-0.5 bg-foreground" />
    </div>
  )
}
