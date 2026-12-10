'use client'

import { Play, RotateCcw, Square } from 'lucide-react'
import { useEffect, useEffectEvent, useMemo, useState } from 'react'
import { RmsTrendChart, type RmsSample } from '@/components/charts/rms-trend-chart'
import { WaveformChart } from '@/components/charts/waveform-chart'
import { ConditionSelector } from '@/components/common/condition-selector'
import { Panel } from '@/components/common/panel'
import { Button } from '@/components/ui/button'
import { FRAME_SIZE, SAMPLE_RATE, peak, rms, toWaveformPoints } from '@/lib/signal-processing'
import { generateSimulatedFrame } from '@/lib/simulated/generator'
import type { LeakCondition } from '@/lib/types'

const UPDATE_INTERVAL_MS = 500
const HISTORY_LENGTH = 40

export function LiveMonitor() {
  const [running, setRunning] = useState(false)
  const [condition, setCondition] = useState<LeakCondition>('normal')
  const [frame, setFrame] = useState(1)
  const [history, setHistory] = useState<RmsSample[]>([])

  const samples = useMemo(() => generateSimulatedFrame(condition, frame), [condition, frame])

  const tick = useEffectEvent(() => {
    const next = frame + 1
    const nextRms = rms(generateSimulatedFrame(condition, next))
    setFrame(next)
    setHistory((h) => [...h.slice(-(HISTORY_LENGTH - 1)), { frame: next, rms: Number(nextRms.toFixed(4)) }])
  })

  useEffect(() => {
    if (!running) return
    const id = setInterval(() => tick(), UPDATE_INTERVAL_MS)
    return () => clearInterval(id)
  }, [running])

  function reset() {
    setRunning(false)
    setFrame(1)
    setHistory([])
  }

  const readings = [
    { label: 'State', value: running ? 'Running' : 'Stopped' },
    { label: 'Frame', value: String(frame) },
    { label: 'RMS', value: rms(samples).toFixed(4) },
    { label: 'Peak', value: peak(samples).toFixed(4) },
  ]

  return (
    <>
      <div className="flex flex-col gap-4 rounded-lg border bg-card p-4 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <Button onClick={() => setRunning((r) => !r)} variant={running ? 'destructive' : 'default'}>
            {running ? <Square aria-hidden="true" /> : <Play aria-hidden="true" />}
            {running ? 'Stop Monitoring' : 'Start Monitoring'}
          </Button>
          <Button variant="outline" onClick={reset}>
            <RotateCcw aria-hidden="true" />
            Reset
          </Button>
        </div>
        <div className="flex flex-col gap-1 md:items-end">
          <span className="text-xs text-muted-foreground">Inject simulated condition</span>
          <ConditionSelector value={condition} onChange={setCondition} />
        </div>
      </div>

      <dl className="grid grid-cols-2 gap-4 md:grid-cols-4" aria-live="polite">
        {readings.map(({ label, value }) => (
          <div key={label} className="rounded-lg border bg-card px-4 py-3">
            <dt className="text-xs uppercase tracking-wide text-muted-foreground">{label}</dt>
            <dd className="font-mono text-lg font-medium">{value}</dd>
          </div>
        ))}
      </dl>

      <Panel
        title="Live Waveform"
        description={`${SAMPLE_RATE / 1000} kHz · ${FRAME_SIZE} samples per frame · updates every ${UPDATE_INTERVAL_MS} ms`}
        action={
          <span className="flex items-center gap-2 text-xs text-muted-foreground">
            <span className={running ? 'size-2 rounded-full bg-primary' : 'size-2 rounded-full bg-border'} aria-hidden="true" />
            {running ? 'Streaming' : 'Paused'}
          </span>
        }
      >
        <WaveformChart data={toWaveformPoints(samples)} height={280} />
      </Panel>

      <Panel title="RMS Trend" description={`Last ${HISTORY_LENGTH} frames`}>
        {history.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">Press Start Monitoring to record the RMS trend.</p>
        ) : (
          <RmsTrendChart data={history} />
        )}
      </Panel>
    </>
  )
}
