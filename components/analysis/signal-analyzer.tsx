'use client'

import { useMemo, useState } from 'react'
import { BandEnergyChart } from '@/components/charts/band-energy-chart'
import { SpectrumChart } from '@/components/charts/spectrum-chart'
import { WaveformChart } from '@/components/charts/waveform-chart'
import { ConditionSelector } from '@/components/common/condition-selector'
import { Panel } from '@/components/common/panel'
import { analyzeFrame, toWaveformPoints } from '@/lib/signal-processing'
import { generateSimulatedFrame } from '@/lib/simulated/generator'
import type { LeakCondition } from '@/lib/types'

export function SignalAnalyzer() {
  const [condition, setCondition] = useState<LeakCondition>('normal')
  const samples = useMemo(() => generateSimulatedFrame(condition, 7), [condition])
  const analysis = useMemo(() => analyzeFrame(samples), [samples])

  const features = [
    { label: 'Peak amplitude', value: analysis.peak.toFixed(4), note: 'max |x[n]|' },
    { label: 'RMS energy', value: analysis.rms.toFixed(4), note: '√(Σx² / N)' },
    { label: 'Crest factor', value: analysis.crestFactor.toFixed(2), note: 'peak / RMS' },
    { label: 'Dominant frequency', value: `${analysis.dominantFrequency} Hz`, note: 'largest DFT bin' },
  ]

  return (
    <>
      <div className="flex flex-col gap-2 rounded-lg border bg-card p-4 md:flex-row md:items-center md:justify-between">
        <p className="text-sm text-muted-foreground">Select a test condition to analyse its simulated signal.</p>
        <ConditionSelector value={condition} onChange={setCondition} />
      </div>

      <Panel title="Extracted Features" description="Time-domain and frequency-domain features used as TinyML inputs">
        <dl className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {features.map(({ label, value, note }) => (
            <div key={label} className="flex flex-col gap-0.5 rounded-md bg-muted px-4 py-3">
              <dt className="text-xs text-muted-foreground">{label}</dt>
              <dd className="font-mono text-lg font-medium">{value}</dd>
              <dd className="font-mono text-xs text-muted-foreground">{note}</dd>
            </div>
          ))}
        </dl>
      </Panel>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Panel title="Signal Amplitude" description="Time-domain waveform">
          <WaveformChart data={toWaveformPoints(samples)} />
        </Panel>
        <Panel title="Frequency Analysis" description="Magnitude spectrum (dBFS)">
          <SpectrumChart data={analysis.spectrum} />
        </Panel>
      </div>

      <Panel title="RMS Energy by Frequency Band" description="Percentage of total spectral energy in each band">
        <BandEnergyChart data={analysis.bands} />
      </Panel>
    </>
  )
}
