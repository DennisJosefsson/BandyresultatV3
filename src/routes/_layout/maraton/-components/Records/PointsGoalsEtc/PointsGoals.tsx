import type { RecordDataArrays } from '@/lib/types/records'
import { seasonAverageRows, seasonTotalRows } from '../recordRows'
import { RecordList } from '@/components/Common/Records/RecordList'
import { RecordSection } from '@/components/Common/Records/RecordLayout'

const PointsGoals = ({ data }: { data: RecordDataArrays }) => {
  return (
    <>
      <RecordSection title="Högsta genomsnitt per match">
        <RecordList title="Alla matcher" rows={seasonAverageRows(data.averageMax)} />
        <RecordList title="Hemma" rows={seasonAverageRows(data.averageMaxHome)} />
        <RecordList title="Borta" rows={seasonAverageRows(data.averageMaxAway)} />
      </RecordSection>
      <RecordSection title="Lägsta genomsnitt per match">
        <RecordList title="Alla matcher" rows={seasonAverageRows(data.averageMin)} />
        <RecordList title="Hemma" rows={seasonAverageRows(data.averageMinHome)} />
        <RecordList title="Borta" rows={seasonAverageRows(data.averageMinAway)} />
      </RecordSection>
      <RecordSection title="Högsta totalsumma">
        <RecordList title="Alla matcher" rows={seasonTotalRows(data.sumMax)} />
        <RecordList title="Hemma" rows={seasonTotalRows(data.sumMaxHome)} />
        <RecordList title="Borta" rows={seasonTotalRows(data.sumMaxAway)} />
      </RecordSection>
      <RecordSection title="Lägsta totalsumma">
        <RecordList title="Alla matcher" rows={seasonTotalRows(data.sumMin)} />
        <RecordList title="Hemma" rows={seasonTotalRows(data.sumMinHome)} />
        <RecordList title="Borta" rows={seasonTotalRows(data.sumMinAway)} />
      </RecordSection>
    </>
  )
}

export default PointsGoals
