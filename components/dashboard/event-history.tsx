import { StatusBadge, severityTone } from '@/components/common/status-badge'
import type { PipelineEvent } from '@/lib/types'

export function EventHistory({ events }: { events: PipelineEvent[] }) {
  return (
    <ol className="flex flex-col divide-y">
      {events.map((event) => (
        <li key={event.id} className="flex flex-col gap-1 py-3 first:pt-0 last:pb-0">
          <div className="flex items-center justify-between gap-2">
            <StatusBadge tone={severityTone[event.severity]}>{event.severity}</StatusBadge>
            <time className="font-mono text-xs text-muted-foreground">{event.timestamp}</time>
          </div>
          <p className="text-sm leading-relaxed">{event.message}</p>
          <p className="font-mono text-xs text-muted-foreground">
            {event.id} · {event.segmentId}
          </p>
        </li>
      ))}
    </ol>
  )
}
