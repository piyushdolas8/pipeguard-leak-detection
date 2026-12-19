import type { TelemetryAlert, TelemetryPacket } from './types'

interface TelemetryStore {
  latest: TelemetryPacket | null
  alerts: TelemetryAlert[]
  sequence: number
}

const globalForTelemetry = globalThis as typeof globalThis & {
  pipeguardTelemetryStore?: TelemetryStore
}

export const telemetryStore = (globalForTelemetry.pipeguardTelemetryStore ??= {
  latest: null,
  alerts: [],
  sequence: 0,
})

export function recordTelemetry(packet: TelemetryPacket) {
  const previous = telemetryStore.latest
  telemetryStore.latest = packet

  if (
    packet.status !== 'normal' &&
    (previous?.status !== packet.status || previous.segment !== packet.segment)
  ) {
    telemetryStore.sequence += 1
    const conditionName = packet.status === 'small-leak' ? 'Small Leak' : 'Major Leak'
    telemetryStore.alerts.unshift({
      id: `AL-LIVE-${String(telemetryStore.sequence).padStart(3, '0')}`,
      timestamp: packet.timestamp,
      severity: packet.status === 'small-leak' ? 'warning' : 'critical',
      segmentId: packet.segment,
      condition: packet.status,
      status: 'open',
      message: `${conditionName} detected with ${
        (packet.confidence * (packet.confidence <= 1 ? 100 : 1)).toFixed(1)
      }% confidence.`,
    })
    telemetryStore.alerts = telemetryStore.alerts.slice(0, 100)
  }
}
