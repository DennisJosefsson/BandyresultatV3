import { getRouteApi } from '@tanstack/react-router'
import { Card, CardAction, CardContent, CardHeader, CardTitle } from '@/components/base/ui/card'
import { Button } from '@/components/base/ui/button'
import FactList from './FactList'

const route = getRouteApi('/_layout/dashboard/season/$seasonId/')

const Metadata = () => {
  const { seasonId } = route.useParams()
  const metadata = route.useLoaderData({ select: (s) => s.metadata })

  return (
    <Card>
      <CardHeader className="items-center">
        <CardTitle className="text-base font-semibold">Säsongsfakta</CardTitle>
        <CardAction>
          <Button
            variant="outline"
            aria-label="Ändra säsongsfakta"
            render={
              <route.Link
                to="/dashboard/season/$seasonId/metadata"
                params={{ seasonId }}
                search={(prev) => ({ women: prev.women })}
              >
                Ändra
              </route.Link>
            }
            nativeButton={false}
          />
        </CardAction>
      </CardHeader>
      <CardContent>
        <FactList
          facts={[
            { label: 'Finalstad', value: metadata.hostCity },
            { label: 'Finaldatum', value: metadata.finalDate },
            { label: 'SM-guld', value: metadata.winnerName },
            { label: 'Kommentar', value: metadata.comment },
          ]}
        />
      </CardContent>
    </Card>
  )
}

export default Metadata
