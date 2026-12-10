'use client'

import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import type { SpectrumPoint } from '@/lib/types'
import { axisProps, tooltipProps } from './chart-styles'

interface SpectrumChartProps {
  data: SpectrumPoint[]
  height?: number
}

export function SpectrumChart({ data, height = 240 }: SpectrumChartProps) {
  return (
    <div style={{ height }} role="img" aria-label="Frequency spectrum: magnitude in dB versus frequency">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 8, bottom: 16, left: 0 }}>
          <CartesianGrid stroke="var(--chart-grid)" vertical={false} />
          <XAxis
            dataKey="frequency"
            type="number"
            domain={[0, 8000]}
            ticks={[0, 2000, 4000, 6000, 8000]}
            tickFormatter={(v: number) => `${v / 1000}k`}
            label={{ value: 'Frequency (Hz)', position: 'insideBottom', offset: -8, fontSize: 11, fill: 'var(--muted-foreground)' }}
            {...axisProps}
          />
          <YAxis domain={[-80, 0]} width={36} {...axisProps} />
          <Tooltip
            {...tooltipProps}
            labelFormatter={(v) => `${v} Hz`}
            formatter={(v) => [`${v} dB`, 'Magnitude']}
          />
          <Area
            type="linear"
            dataKey="db"
            baseValue={-80}
            stroke="var(--chart-1)"
            fill="var(--chart-1)"
            fillOpacity={0.12}
            strokeWidth={1.25}
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}
