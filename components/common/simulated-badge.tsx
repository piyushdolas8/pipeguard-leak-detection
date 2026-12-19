'use client'

import { FlaskConical } from 'lucide-react'
import { SIMULATION_NOTICE } from '@/lib/simulated/demo-data'
import { useTelemetry } from '@/components/telemetry/telemetry-provider'

export function SimulatedBadge() {
  const { latest, error } = useTelemetry()

  if (latest) {
    return (
      <span className="inline-flex w-fit items-center gap-1.5 rounded border border-success/40 bg-success/10 px-2 py-1 text-xs font-medium text-success">
        <span className="size-2 animate-pulse rounded-full bg-success" aria-hidden="true" />
        ESP32-S3 Live Stream
      </span>
    )
  }

  return (
    <span
      title={error ? `Telemetry unavailable: ${error}` : undefined}
      className="inline-flex w-fit items-center gap-1.5 rounded border border-warning/40 bg-warning/10 px-2 py-1 text-xs font-medium text-warning"
    >
      <FlaskConical className="size-3.5" aria-hidden="true" />
      Simulated data
    </span>
  )
}

export function SimulationNotice({ children }: { children?: React.ReactNode }) {
  const { latest } = useTelemetry()

  if (latest) {
    return (
      <div role="status" className="flex gap-3 rounded-lg border border-success/40 bg-success/10 px-4 py-3 text-sm leading-relaxed">
        <span className="mt-1 size-2 shrink-0 rounded-full bg-success" aria-hidden="true" />
        <p>
          <span className="font-semibold">ESP32-S3 live stream active. </span>
          Latest packet: {latest.status.replace('-', ' ')} on {latest.segment} at {latest.timestamp}.
          Static examples and historical records may still contain simulated data.
        </p>
      </div>
    )
  }

  return (
    <div role="note" className="flex gap-3 rounded-lg border border-warning/40 bg-warning/10 px-4 py-3 text-sm leading-relaxed">
      <FlaskConical className="mt-0.5 size-4 shrink-0 text-warning" aria-hidden="true" />
      <p>
        <span className="font-semibold">Demonstration mode. </span>
        {children ?? SIMULATION_NOTICE}
      </p>
    </div>
  )
}
