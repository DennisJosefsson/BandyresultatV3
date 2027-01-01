import { Button } from '@/components/base/ui/button'
import {
  Card,
  CardAction,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/base/ui/card'
import { DateTime } from '@/components/Common/Date'
import { zd } from '@/lib/utils/zod'
import { createFileRoute } from '@tanstack/react-router'
import {
  ArrowLeftIcon,
  CheckIcon,
  CopyIcon,
  ExternalLinkIcon,
} from 'lucide-react'
import type { ReactNode } from 'react'
import { useCopyToClipboard } from 'usehooks-ts'
import { getSingleError } from '../-functions/ErrorFunctions/getSingleError'

export const Route = createFileRoute(
  '/_layout/dashboard/$errorId/',
)({
  params: {
    parse: (params) => ({
      errorId: zd
        .number()
        .int()
        .parse(Number(params.errorId)),
    }),
    stringify: ({ errorId }) => ({ errorId: `${errorId}` }),
  },
  loader: async ({ params }) => {
    const error = await getSingleError({
      data: { errorId: params.errorId },
    })
    if (!error) throw new Error('Missing error data')

    return error
  },
  component: RouteComponent,
})

function RouteComponent() {
  const data = Route.useLoaderData()

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-4 py-2">
      <Route.Link
        to="/dashboard"
        search={(prev) => ({ ...prev })}
        className="flex w-fit flex-row items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeftIcon
          className="size-4"
          aria-hidden="true"
        />
        Alla fel
      </Route.Link>
      {data.status === 404 ? (
        <p className="mt-4 text-center text-sm">
          {data.message}
        </p>
      ) : (
        <ErrorDetails
          key={data.error.errorId}
          error={data.error}
          similar={data.similar}
        />
      )}
    </div>
  )
}

type ErrorData = Extract<
  Awaited<ReturnType<typeof getSingleError>>,
  { status: 200 }
>

function ErrorDetails({
  error,
  similar,
}: Pick<ErrorData, 'error' | 'similar'>) {
  // Failed queries put all their SQL in the message.
  const isLong = (error.message?.length ?? 0) > 200

  return (
    <>
      <Card>
        <CardContent>
          <span className="text-sm text-muted-foreground">
            {error.name}
          </span>
          <h1 className="line-clamp-3 text-lg/snug font-semibold wrap-anywhere">
            {error.message}
          </h1>
        </CardContent>
        <CardContent>
          <dl className="grid grid-cols-1 gap-4 border-t pt-4 text-sm sm:grid-cols-3">
            <Fact title="Tidpunkt">
              <DateTime seconds>{error.loggedAt}</DateTime>
            </Fact>
            <Fact title="Källa">
              {error.backend ? 'Backend' : 'Frontend'}
            </Fact>
            <Fact title="Ursprung">
              <Origin origin={error.origin?.trim()} />
            </Fact>
          </dl>
        </CardContent>
      </Card>

      {isLong ? (
        <TextBlock
          title="Hela meddelandet"
          text={error.message}
        />
      ) : null}
      <TextBlock title="Stack trace" text={error.body} />

      <Card>
        <CardHeader>
          <CardTitle className="text-base font-semibold">Samma fel</CardTitle>
          <CardAction className="text-muted-foreground">
            {similar.count === 1
              ? '1 gång till'
              : `${similar.count} gånger till`}
          </CardAction>
        </CardHeader>
        <CardContent>
          {similar.count === 0 ? (
            <p className="text-sm text-muted-foreground">
              Felet har bara loggats en gång.
            </p>
          ) : (
            <ul className="divide-y text-sm tabular-nums">
              {similar.latest.map((other) => (
                <li key={other.errorId}>
                  <Route.Link
                    to="/dashboard/$errorId"
                    params={{ errorId: other.errorId }}
                    search={(prev) => ({ ...prev })}
                    className="block py-2 hover:bg-muted"
                  >
                    <DateTime seconds>
                      {other.loggedAt}
                    </DateTime>
                  </Route.Link>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </>
  )
}

const ipAddress = zd.union([zd.ipv4(), zd.ipv6()])

function Origin({ origin }: { origin: string | undefined }) {
  if (!origin) return 'Saknas'
  // The column also holds texts such as "Ingen IP".
  if (!ipAddress.safeParse(origin).success) return origin

  return (
    <a
      href={`https://ipinfo.io/${origin}`}
      target="_blank"
      rel="noreferrer"
      title="Slå upp IP-adressen på ipinfo.io"
      className="underline underline-offset-2"
    >
      {origin}
      <ExternalLinkIcon
        className="ml-1 inline size-3.5"
        aria-hidden="true"
      />
    </a>
  )
}

function Fact({
  title,
  children,
}: {
  title: string
  children: ReactNode
}) {
  return (
    <div>
      <dt className="text-xs text-muted-foreground">
        {title}
      </dt>
      <dd className="wrap-anywhere">{children}</dd>
    </div>
  )
}

function TextBlock({
  title,
  text,
}: {
  title: string
  text: string | null
}) {
  const [copiedText, copy] = useCopyToClipboard()
  const content = text?.trim()

  return (
    <Card>
      <CardHeader className="items-center">
        <CardTitle className="text-base font-semibold">{title}</CardTitle>
        {content ? (
          <CardAction>
            <Button
              variant="outline"
              onClick={() => copy(content)}
            >
              {copiedText ? <CheckIcon /> : <CopyIcon />}
              {copiedText ? 'Kopierad' : 'Kopiera'}
            </Button>
          </CardAction>
        ) : null}
      </CardHeader>
      <CardContent>
        {content ? (
          <pre className="max-h-128 overflow-y-auto bg-muted p-3 font-mono text-xs/relaxed font-normal wrap-anywhere whitespace-pre-wrap">
            {content}
          </pre>
        ) : (
          <p className="text-sm text-muted-foreground">
            Saknas.
          </p>
        )}
      </CardContent>
    </Card>
  )
}
