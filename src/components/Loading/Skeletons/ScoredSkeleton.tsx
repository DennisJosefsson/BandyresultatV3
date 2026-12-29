import {
  RecordPage,
  RecordSection,
} from '@/routes/_layout/maraton/-components/Records/RecordLayout'
import { RecordListSkeleton } from './recordStatSkeletons'

const ScoredSkeleton = () => {
  return (
    <RecordPage title="Gjorda mål">
      <RecordSection title="Matcher" columns={2}>
        <RecordListSkeleton />
        <RecordListSkeleton />
      </RecordSection>
      <RecordSection title="Högsta genomsnitt per match">
        <RecordListSkeleton />
        <RecordListSkeleton />
        <RecordListSkeleton />
      </RecordSection>
    </RecordPage>
  )
}

export default ScoredSkeleton
