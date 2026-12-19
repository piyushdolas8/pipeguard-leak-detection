'use client'

import { useMemo, useState } from 'react'
import { PageHeader } from '@/components/common/page-header'
import { Panel } from '@/components/common/panel'
import { SimulationNotice } from '@/components/common/simulated-badge'
import { ConditionBadge, StatusBadge, severityTone } from '@/components/common/status-badge'
import { useTelemetry } from '@/components/telemetry/telemetry-provider'
import { alerts } from '@/lib/simulated/demo-data'
import type { PipelineAlert, TelemetryAlert } from '@/lib/types'

export default function AlertsPage() {
  const { alerts: liveAlerts } = useTelemetry()
  const [resolvedIds, setResolvedIds] = useState<Set<string>>(() => new Set())
  const allAlerts = useMemo(
    () => [...liveAlerts, ...alerts],
    [liveAlerts],
  )
  const openCount = allAlerts.filter((alert) =>
    alert.status !== 'resolved' && !resolvedIds.has(alert.id)
  ).length

  return (
    <>
      <PageHeader
        title="Alerts"
        description="Alerts raised when the acoustic features of a segment move away from its recorded baseline."
      />
      <SimulationNotice />

      <Panel title="Alert Log" description={`${allAlerts.length} alerts · ${openCount} not yet resolved`}>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-sm">
            <thead>
              <tr className="border-b text-left text-xs uppercase tracking-wide text-muted-foreground">
                <th scope="col" className="pb-2 font-medium">ID</th>
                <th scope="col" className="pb-2 font-medium">Time</th>
                <th scope="col" className="pb-2 font-medium">Segment</th>
                <th scope="col" className="pb-2 font-medium">Severity</th>
                <th scope="col" className="pb-2 font-medium">Condition</th>
                <th scope="col" className="pb-2 font-medium">Details</th>
                <th scope="col" className="pb-2 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {allAlerts.map((alert: TelemetryAlert | PipelineAlert) => {
                const isResolved = alert.status === 'resolved' || resolvedIds.has(alert.id)
                return (
                  <tr key={alert.id} className="align-top">
                    <td className="py-3 font-mono text-xs">{alert.id}</td>
                    <td className="py-3 font-mono text-xs text-muted-foreground">{alert.timestamp}</td>
                    <td className="py-3 font-mono text-xs">{alert.segmentId}</td>
                    <td className="py-3">
                      <StatusBadge tone={severityTone[alert.severity]}>{alert.severity}</StatusBadge>
                    </td>
                    <td className="py-3">
                      <ConditionBadge condition={alert.condition} />
                    </td>
                    <td className="py-3 pr-4 leading-relaxed">{alert.message}</td>
                    <td className="py-3">
                      {isResolved ? (
                        <StatusBadge tone="ok">Resolved</StatusBadge>
                      ) : (
                        <button
                          type="button"
                          aria-label={`Resolve alert ${alert.id}`}
                          onClick={() => setResolvedIds((current) => new Set(current).add(alert.id))}
                          className="rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          <StatusBadge tone="warning">Unresolved</StatusBadge>
                        </button>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </Panel>
    </>
  )
}
