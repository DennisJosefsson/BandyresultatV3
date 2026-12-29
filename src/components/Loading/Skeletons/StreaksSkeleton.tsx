import {
  RecordPage,
  RecordSection,
} from '@/components/Common/Records/RecordLayout'
import { RecordListSkeleton } from './recordStatSkeletons'

const StreaksSkeleton = () => {
  return (
    <RecordPage title="Rekordsviter">
      <RecordSection title="Matcher i rad">
        <RecordListSkeleton />
        <RecordListSkeleton />
        <RecordListSkeleton />
        <RecordListSkeleton />
        <RecordListSkeleton />
      </RecordSection>
    </RecordPage>
  )
}

export default StreaksSkeleton
