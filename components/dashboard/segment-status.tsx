import { ConditionBadge } from '@/components/common/status-badge'
import type { PipelineSegment } from '@/lib/types'

export function SegmentStatus({ segments }: { segments: PipelineSegment[] }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b text-left text-xs uppercase tracking-wide text-muted-foreground">
            <th scope="col" className="pb-2 font-medium">Segment</th>
            <th scope="col" className="pb-2 font-medium">Location</th>
            <th scope="col" className="pb-2 font-medium">Sensor</th>
            <th scope="col" className="pb-2 font-medium">Condition</th>
          </tr>
        </thead>
        <tbody className="divide-y">
          {segments.map((segment) => (
            <tr key={segment.id}>
              <td className="py-2.5 font-mono text-xs">{segment.id}</td>
              <td className="py-2.5">{segment.name}</td>
              <td className="py-2.5 text-muted-foreground">{segment.sensorNode}</td>
              <td className="py-2.5">
                <ConditionBadge condition={segment.condition} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
