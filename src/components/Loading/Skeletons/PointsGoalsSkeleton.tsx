import {
  RecordPage,
  RecordSection,
} from '@/routes/_layout/maraton/-components/Records/RecordLayout'
import { RecordListSkeleton } from './recordStatSkeletons'

const PointsGoalsSkeleton = ({ title }: { title: string }) => {
  return (
    <RecordPage title={title}>
      <RecordSection title="Högsta genomsnitt per match">
        <RecordListSkeleton />
        <RecordListSkeleton />
        <RecordListSkeleton />
      </RecordSection>
      <RecordSection title="Lägsta genomsnitt per match">
        <RecordListSkeleton />
        <RecordListSkeleton />
        <RecordListSkeleton />
      </RecordSection>
    </RecordPage>
  )
}

export default PointsGoalsSkeleton
