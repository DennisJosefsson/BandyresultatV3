import { createFileRoute } from '@tanstack/react-router'
import { SignOutButton } from '@clerk/react'
import { RecordPage } from '@/components/Common/Records/RecordLayout'
import { Button } from '@/components/base/ui/button'

export const Route = createFileRoute('/_layout/logout/')({
  staticData: { breadcrumb: 'Logga ut' },
  component: RouteComponent,
})

function RouteComponent() {
  return (
    <div className="@container/records mt-2 px-1">
      <RecordPage title="Logga ut">
        <div className="-mt-4">
          <SignOutButton>
            <Button size="lg">Logga ut</Button>
          </SignOutButton>
        </div>
      </RecordPage>
    </div>
  )
}
