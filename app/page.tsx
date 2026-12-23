'use client'

import { AlertTriangle, AudioLines, Cpu, ShieldCheck } from 'lucide-react'
import { useMemo } from 'react'
import { SpectrumChart } from '@/components/charts/spectrum-chart'
import { WaveformChart } from '@/components/charts/waveform-chart'
import { MetricCard } from '@/components/common/metric-card'
import { PageHeader } from '@/components/common/page-header'
import { Panel } from '@/components/common/panel'
import { SimulationNotice } from '@/components/common/simulated-badge'
import { EventHistory } from '@/components/dashboard/event-history'
import { SegmentStatus } from '@/components/dashboard/segment-status'
import { useTelemetry } from '@/components/telemetry/telemetry-provider'
import { SENSOR_CONNECTED } from '@/lib/sensor'
import { analyzeFrame, toWaveformPoints } from '@/lib/signal-processing'
import { conditionInfo, pipelineSegments, recentEvents } from '@/lib/simulated/demo-data'
import { generateSimulatedFrame } from '@/lib/simulated/generator'
import type { LeakCondition, PipelineEvent } from '@/lib/types'

const severityOrder: LeakCondition[] = ['normal', 'small-leak', 'major-leak']

export default function DashboardPage() {
  const { latest, alerts } = useTelemetry()
  const samples = useMemo(
    () => latest?.waveform ?? generateSimulatedFrame('normal', 42),
    [latest],
  )
  const waveform = useMemo(() => toWaveformPoints(samples), [samples])
  const analysis = useMemo(() => analyzeFrame(samples), [samples])

  const currentCondition = latest?.status

  const worstCondition = pipelineSegments.reduce<LeakCondition>(
    (worst, s) => (severityOrder.indexOf(s.condition) > severityOrder.indexOf(worst) ? s.condition : worst),
    currentCondition ?? 'normal',
  )
  const anomalyCount = latest
    ? alerts.filter((alert) => alert.status === 'open').length
    : recentEvents.filter((e) => e.severity !== 'info').length
  const segments = latest
    ? pipelineSegments.map((segment) => (
      segment.id === latest.segment
        ? { ...segment, condition: latest.status, source: 'sensor' as const }
        : segment
    ))
    : pipelineSegments
  const events: PipelineEvent[] = latest
    ? [
      {
        id: `LIVE-${latest.timestamp}`,
        timestamp: latest.timestamp,
        severity: latest.status === 'major-leak' ? 'critical' : latest.status === 'small-leak' ? 'warning' : 'info',
        segmentId: latest.segment,
        message: `${conditionInfo[latest.status].label} · RMS ${latest.rms.toFixed(4)} · dominant ${latest.dominant_freq} Hz`,
        source: 'sensor',
      },
      ...recentEvents,
    ]
    : recentEvents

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
          value={latest || SENSOR_CONNECTED ? 'Online' : 'Simulation'}
          detail={
            latest
              ? `${latest.segment} · ${Math.round(latest.confidence * (latest.confidence <= 1 ? 100 : 1))}% confidence`
              : SENSOR_CONNECTED
                ? 'ESP32-S3 node connected'
                : 'ESP32-S3 not connected'
          }
          icon={Cpu}
        />
        <MetricCard
          label="Acoustic RMS"
          value={(latest?.rms ?? analysis.rms).toFixed(4)}
          detail={latest ? 'Latest ESP32-S3 packet' : 'Normalised, 512-sample frame'}
          icon={AudioLines}
        />
        <MetricCard
          label="Detected Anomalies"
          value={String(anomalyCount)}
          detail={latest ? 'Active telemetry alerts' : 'Warning or critical events (simulated)'}
          icon={AlertTriangle}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Panel
          title="Acoustic Waveform"
          description={latest ? `16 kHz sampling · ${samples.length} telemetry samples` : '16 kHz sampling, 32 ms frame'}
        >
          <WaveformChart data={waveform} />
        </Panel>
        <Panel
          title="Frequency Spectrum"
          description={`Hann-windowed FFT · dominant ${latest?.dominant_freq ?? analysis.dominantFrequency} Hz`}
        >
          <SpectrumChart data={analysis.spectrum} />
        </Panel>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-5">
        <Panel title="Pipeline Monitoring Status" className="lg:col-span-3">
          <SegmentStatus segments={segments} />
        </Panel>
        <Panel title="Recent Event History" className="lg:col-span-2">
          <EventHistory events={events} />
        </Panel>
      </div>
    </>
  )
}
