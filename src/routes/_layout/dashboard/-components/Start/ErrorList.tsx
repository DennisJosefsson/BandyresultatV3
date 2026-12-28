import { Link } from '@tanstack/react-router'
import { DateTime } from '@/components/Common/Date'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/base/ui/tabs'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/base/ui/table'
import { Card, CardAction, CardContent, CardHeader, CardTitle } from '@/components/base/ui/card'
import type { ErrorGroup } from '../../-functions/ErrorFunctions/getErrors'

type ErrorListProps = {
  backend: Array<ErrorGroup>
  frontend: Array<ErrorGroup>
}

const ErrorList = ({ backend, frontend }: ErrorListProps) => {
  const all = [...backend, ...frontend].sort((a, b) => b.errorId - a.errorId).slice(0, 10)

  const lists = [
    { value: 'all', label: 'Alla', errors: all },
    { value: 'backend', label: 'Backend', errors: backend },
    { value: 'frontend', label: 'Frontend', errors: frontend },
  ]

  return (
    <Tabs defaultValue="all">
      <Card>
        <CardHeader className="items-center">
          <CardTitle className="text-base font-semibold">Senaste fel</CardTitle>
          <CardAction>
            <TabsList>
              {lists.map(({ value, label }) => (
                <TabsTrigger key={value} value={value}>
                  {label}
                </TabsTrigger>
              ))}
            </TabsList>
          </CardAction>
        </CardHeader>
        <CardContent>
          {lists.map(({ value, errors }) => (
            <TabsContent key={value} value={value}>
              <ErrorTable errors={errors} />
            </TabsContent>
          ))}
        </CardContent>
      </Card>
    </Tabs>
  )
}

export default ErrorList

function ErrorTable({ errors }: { errors: Array<ErrorGroup> }) {
  if (errors.length === 0) {
    return <p className="py-4 text-center text-sm text-muted-foreground">Inga fel loggade.</p>
  }

  return (
    <Table className="table-fixed text-xs sm:text-sm">
      <TableHeader>
        <TableRow className="text-xs hover:bg-transparent">
          <TableHead className="text-muted-foreground">Fel</TableHead>
          <TableHead className="w-12 text-right text-muted-foreground sm:w-16">Antal</TableHead>
          <TableHead className="hidden w-24 pl-6 text-muted-foreground sm:table-cell">
            Källa
          </TableHead>
          <TableHead className="w-32 text-right text-muted-foreground sm:w-40">Senast</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {errors.map((error) => (
          <TableRow key={error.errorId}>
            <TableCell>
              <Link
                from="/dashboard"
                to="/dashboard/$errorId"
                params={{ errorId: error.errorId }}
                search={(prev) => ({ women: prev.women })}
                className="block truncate font-medium underline-offset-4 hover:underline"
                title={error.message}
              >
                {error.message}
              </Link>
              <span className="block truncate text-xs text-muted-foreground">{error.name}</span>
            </TableCell>
            <TableCell className="text-right tabular-nums">{error.count}</TableCell>
            <TableCell className="hidden pl-6 sm:table-cell">
              {error.backend ? 'Backend' : 'Frontend'}
            </TableCell>
            <TableCell className="text-right tabular-nums">
              <DateTime>{error.loggedAt}</DateTime>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
