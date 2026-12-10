import type { Metadata } from 'next'
import { PageHeader } from '@/components/common/page-header'
import { SimulationNotice } from '@/components/common/simulated-badge'
import { LiveMonitor } from '@/components/live/live-monitor'

export const metadata: Metadata = { title: 'Live Monitoring | PIPEGUARD' }

export default function LiveMonitoringPage() {
  return (
    <>
      <PageHeader
        title="Live Monitoring"
        description="Streams acoustic frames and tracks RMS energy over time. Frames are generated in the browser until the ESP32-S3 node is connected."
      />
      <SimulationNotice>
        The waveform below is produced by a software signal generator, not by the INMP441 microphone.
      </SimulationNotice>
      <LiveMonitor />
    </>
  )
}
