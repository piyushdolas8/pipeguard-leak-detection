import { AlertTriangle, AudioLines, Cpu, ShieldCheck } from 'lucide-react'
import { SpectrumChart } from '@/components/charts/spectrum-chart'
import { WaveformChart } from '@/components/charts/waveform-chart'
import { MetricCard } from '@/components/common/metric-card'
import { PageHeader } from '@/components/common/page-header'
import { Panel } from '@/components/common/panel'
import { SimulationNotice } from '@/components/common/simulated-badge'
import { EventHistory } from '@/components/dashboard/event-history'
import { SegmentStatus } from '@/components/dashboard/segment-status'
import { SENSOR_CONNECTED } from '@/lib/sensor'
import { analyzeFrame, toWaveformPoints } from '@/lib/signal-processing'
import { conditionInfo, pipelineSegments, recentEvents } from '@/lib/simulated/demo-data'
import { generateSimulatedFrame } from '@/lib/simulated/generator'
import type { LeakCondition } from '@/lib/types'

const severityOrder: LeakCondition[] = ['normal', 'small-leak', 'major-leak']

export default function DashboardPage() {
  const samples = generateSimulatedFrame('normal', 42)
  const analysis = analyzeFrame(samples)

  const worstCondition = pipelineSegments.reduce<LeakCondition>(
    (worst, s) => (severityOrder.indexOf(s.condition) > severityOrder.indexOf(worst) ? s.condition : worst),
    'normal',
  )
  const anomalyCount = recentEvents.filter((e) => e.severity !== 'info').length

  return (
    <>
      <PageHeader
        title="Dashboard"
        description="Overview of the pipeline test rig: current condition, acoustic signal and recent events."
      />
      <SimulationNotice />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          label="Pipeline Status"
          value={conditionInfo[worstCondition].label}
          detail={`${pipelineSegments.length} segments monitored`}
          icon={ShieldCheck}
        />
        <MetricCard
          label="Sensor Status"
          value={SENSOR_CONNECTED ? 'Online' : 'Simulation'}
          detail={SENSOR_CONNECTED ? 'ESP32-S3 node connected' : 'ESP32-S3 not connected'}
          icon={Cpu}
        />
        <MetricCard
          label="Acoustic RMS"
          value={analysis.rms.toFixed(4)}
          detail="Normalised, 512-sample frame"
          icon={AudioLines}
        />
        <MetricCard
          label="Detected Anomalies"
          value={String(anomalyCount)}
          detail="Warning or critical events (simulated)"
          icon={AlertTriangle}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Panel title="Acoustic Waveform" description="16 kHz sampling, 32 ms frame">
          <WaveformChart data={toWaveformPoints(samples)} />
        </Panel>
        <Panel title="Frequency Spectrum" description={`Hann-windowed DFT · dominant ${analysis.dominantFrequency} Hz`}>
          <SpectrumChart data={analysis.spectrum} />
        </Panel>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-5">
        <Panel title="Pipeline Monitoring Status" className="lg:col-span-3">
          <SegmentStatus segments={pipelineSegments} />
        </Panel>
        <Panel title="Recent Event History" className="lg:col-span-2">
          <EventHistory events={recentEvents} />
        </Panel>
      </div>
    </>
  )
}
