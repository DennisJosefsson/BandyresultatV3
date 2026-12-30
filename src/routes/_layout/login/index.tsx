import { SignIn } from '@clerk/react'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/_layout/login/')({
  staticData: { breadcrumb: 'Inloggning' },
  component: RouteComponent,
})

function RouteComponent() {
  return (
    <div className="mt-8 flex justify-center sm:mt-16">
      <SignIn oauthFlow="popup" />
    </div>
  )
}
