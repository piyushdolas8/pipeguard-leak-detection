'use client'

import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import type { BandEnergy } from '@/lib/types'
import { axisProps, tooltipProps } from './chart-styles'

export function BandEnergyChart({ data, height = 220 }: { data: BandEnergy[]; height?: number }) {
  return (
    <div style={{ height }} role="img" aria-label="Share of spectral energy per frequency band">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
          <CartesianGrid stroke="var(--chart-grid)" vertical={false} />
          <XAxis dataKey="band" {...axisProps} interval={0} />
          <YAxis domain={[0, 100]} unit="%" width={40} {...axisProps} />
          <Tooltip {...tooltipProps} cursor={{ fill: 'var(--muted)' }} formatter={(v) => [`${v}%`, 'Energy share']} />
          <Bar dataKey="percent" fill="var(--chart-1)" radius={[3, 3, 0, 0]} isAnimationActive={false} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
