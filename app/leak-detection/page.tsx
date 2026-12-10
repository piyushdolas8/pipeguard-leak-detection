import type { Metadata } from 'next'
import { PageHeader } from '@/components/common/page-header'
import { SimulationNotice } from '@/components/common/simulated-badge'
import { ConditionCard } from '@/components/leak/condition-card'
import type { LeakCondition } from '@/lib/types'

export const metadata: Metadata = { title: 'Leak Detection | PIPEGUARD' }

const CONDITIONS: LeakCondition[] = ['normal', 'small-leak', 'major-leak']

export default function LeakDetectionPage() {
  return (
    <>
      <PageHeader
        title="Leak Detection"
        description="The three pipeline conditions the TinyML classifier is being designed to distinguish, with their expected acoustic signatures."
      />
      <SimulationNotice>
        These results are simulated demonstration data, not validated detection results. The TinyML model has not
        been trained or tested on real pipeline recordings yet, and the classifier scores below are placeholders.
      </SimulationNotice>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {CONDITIONS.map((condition) => (
          <ConditionCard key={condition} condition={condition} />
        ))}
      </div>

      <section className="rounded-lg border bg-card p-5">
        <h2 className="text-sm font-semibold">Validation status</h2>
        <ul className="mt-3 flex flex-col gap-2 text-sm leading-relaxed text-muted-foreground">
          <li>Dataset collection from the physical test rig: pending</li>
          <li>TinyML model training (Edge Impulse / TensorFlow Lite Micro): pending</li>
          <li>On-device inference on ESP32-S3: pending</li>
          <li>Accuracy, precision and recall evaluation: pending</li>
        </ul>
      </section>
    </>
  )
}
