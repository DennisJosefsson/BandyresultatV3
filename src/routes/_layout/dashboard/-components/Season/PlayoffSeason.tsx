import { getRouteApi } from '@tanstack/react-router'
import { Card, CardAction, CardContent, CardHeader, CardTitle } from '@/components/base/ui/card'
import { Button } from '@/components/base/ui/button'
import FactList from './FactList'

const route = getRouteApi('/_layout/dashboard/season/$seasonId/')

const yesOrNo = (value: boolean | null) => (value ? 'Ja' : 'Nej')

const PlayoffSeason = () => {
  const { seasonId } = route.useParams()
  const playoffSeason = route.useLoaderData({ select: (s) => s.playoffSeason })

  return (
    <Card>
      <CardHeader className="items-center">
        <CardTitle className="text-base font-semibold">Slutspelsformat</CardTitle>
        <CardAction>
          <Button
            variant="outline"
            aria-label="Ändra slutspelsformat"
            render={
              <route.Link
                to="/dashboard/season/$seasonId/playoffseason"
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
            { label: 'Åttondelsfinaler', value: yesOrNo(playoffSeason.hasEight) },
            { label: 'Kvartsfinaler', value: yesOrNo(playoffSeason.hasQuarter) },
            { label: 'Slutspel som serier', value: yesOrNo(playoffSeason.playoffAsSeries) },
            { label: 'Uefa-sortering', value: yesOrNo(playoffSeason.uefaSorting) },
          ]}
        />
      </CardContent>
    </Card>
  )
}

export default PlayoffSeason
