'use client'

import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { axisProps, tooltipProps } from './chart-styles'

export interface RmsSample {
  frame: number
  rms: number
}

export function RmsTrendChart({ data, height = 180 }: { data: RmsSample[]; height?: number }) {
  return (
    <div style={{ height }} role="img" aria-label="RMS energy per frame over time">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
          <CartesianGrid stroke="var(--chart-grid)" vertical={false} />
          <XAxis dataKey="frame" {...axisProps} />
          <YAxis domain={[0, 0.4]} width={36} {...axisProps} />
          <Tooltip
            {...tooltipProps}
            labelFormatter={(v) => `Frame ${v}`}
            formatter={(v) => [Number(v).toFixed(4), 'RMS']}
          />
          <Line type="linear" dataKey="rms" stroke="var(--chart-1)" strokeWidth={1.5} dot={false} isAnimationActive={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}
