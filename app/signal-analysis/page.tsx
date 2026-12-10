import type { Metadata } from 'next'
import { SignalAnalyzer } from '@/components/analysis/signal-analyzer'
import { PageHeader } from '@/components/common/page-header'
import { SimulationNotice } from '@/components/common/simulated-badge'

export const metadata: Metadata = { title: 'Signal Analysis | PIPEGUARD' }

export default function SignalAnalysisPage() {
  return (
    <>
      <PageHeader
        title="Signal Analysis"
        description="Amplitude, RMS energy and frequency content of one acoustic frame, computed with the same functions intended for real sensor data."
      />
      <SimulationNotice />
      <SignalAnalyzer />
    </>
  )
}
