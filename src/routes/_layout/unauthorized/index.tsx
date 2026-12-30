import { createFileRoute } from '@tanstack/react-router'
import { ErrorPage } from '@/components/ErrorComponents/ErrorPage'

export const Route = createFileRoute('/_layout/unauthorized/')({
  loader: (context) => {
    return context.location.state.redirectCause
  },
  component: RouteComponent,
})

function RouteComponent() {
  const data = Route.useLoaderData()
  const errorString = data ?? 'Måste vara inloggad för att se sidan.'

  return (
    <ErrorPage title="Aj då!">
      <p>{errorString}</p>
    </ErrorPage>
  )
}
