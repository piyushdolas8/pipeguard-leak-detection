'use client'

import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import type { WaveformPoint } from '@/lib/types'
import { axisProps, tooltipProps } from './chart-styles'

interface WaveformChartProps {
  data: WaveformPoint[]
  height?: number
}

export function WaveformChart({ data, height = 240 }: WaveformChartProps) {
  return (
    <div style={{ height }} role="img" aria-label="Acoustic waveform: amplitude versus time in milliseconds">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: 8, bottom: 16, left: 0 }}>
          <CartesianGrid stroke="var(--chart-grid)" vertical={false} />
          <XAxis
            dataKey="t"
            type="number"
            domain={['dataMin', 'dataMax']}
            tickFormatter={(v: number) => v.toFixed(0)}
            label={{ value: 'Time (ms)', position: 'insideBottom', offset: -8, fontSize: 11, fill: 'var(--muted-foreground)' }}
            {...axisProps}
          />
          <YAxis domain={[-1, 1]} ticks={[-1, -0.5, 0, 0.5, 1]} width={36} {...axisProps} />
          <Tooltip
            {...tooltipProps}
            labelFormatter={(v) => `t = ${v} ms`}
            formatter={(v) => [Number(v).toFixed(3), 'Amplitude']}
          />
          <Line
            type="linear"
            dataKey="amplitude"
            stroke="var(--chart-1)"
            strokeWidth={1.25}
            dot={false}
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
