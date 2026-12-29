import {
  RecordPage,
  RecordSection,
} from '@/components/Common/Records/RecordLayout'
import { RecordListSkeleton } from './recordStatSkeletons'

const GeneralStatsSkeleton = () => {
  return (
    <RecordPage title="Statistik">
      <RecordSection columns={2}>
        <RecordListSkeleton />
        <RecordListSkeleton />
        <RecordListSkeleton />
        <RecordListSkeleton />
      </RecordSection>
    </RecordPage>
  )
}

export default GeneralStatsSkeleton
