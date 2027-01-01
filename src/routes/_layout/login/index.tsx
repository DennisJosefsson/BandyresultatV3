import { SignIn } from '@clerk/react'
import { createFileRoute } from '@tanstack/react-router'
import { useSwedishTexts } from '@/integrations/clerk/swedishTexts'

export const Route = createFileRoute('/_layout/login/')({
  staticData: { breadcrumb: 'Inloggning' },
  component: RouteComponent,
})

function RouteComponent() {
  const hasTexts = useSwedishTexts()

  return (
    <div className="mt-8 flex justify-center sm:mt-16">
      {hasTexts && <SignIn oauthFlow="popup" />}
    </div>
  )
}
