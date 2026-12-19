/**
 * SIMULATED DATA ONLY.
 * Static demonstration records used until the ESP32-S3 sensor node is connected.
 * Nothing in this file is a measured or validated result.
 */
import type { LeakCondition, PipelineAlert, PipelineEvent, PipelineSegment } from '../types'

export const SIMULATION_NOTICE =
  'All values on this page are simulated demonstration data generated in the browser. They are not measured or validated leak detection results.'

export const pipelineSegments: PipelineSegment[] = [
  { id: 'SEG-01', name: 'Inlet section (0–5 m)', sensorNode: 'Node A', condition: 'normal', source: 'simulated' },
  { id: 'SEG-02', name: 'Elbow joint (5–8 m)', sensorNode: 'Node A', condition: 'normal', source: 'simulated' },
  { id: 'SEG-03', name: 'Straight run (8–15 m)', sensorNode: 'Node B', condition: 'normal', source: 'simulated' },
  { id: 'SEG-04', name: 'Valve assembly (15–18 m)', sensorNode: 'Node B', condition: 'normal', source: 'simulated' },
]

export const recentEvents: PipelineEvent[] = [
  { id: 'EV-108', timestamp: '2026-12-10 10:42', severity: 'info', segmentId: 'SEG-01', message: 'Monitoring session started (simulation mode)', source: 'simulated' },
  { id: 'EV-107', timestamp: '2026-12-10 09:15', severity: 'info', segmentId: 'SEG-04', message: 'Baseline acoustic profile recorded', source: 'simulated' },
  { id: 'EV-106', timestamp: '2026-12-09 16:30', severity: 'warning', segmentId: 'SEG-03', message: 'RMS above baseline — possible small leak', source: 'simulated' },
  { id: 'EV-105', timestamp: '2026-12-09 16:34', severity: 'info', segmentId: 'SEG-03', message: 'Condition returned to normal', source: 'simulated' },
  { id: 'EV-104', timestamp: '2026-12-08 11:02', severity: 'critical', segmentId: 'SEG-02', message: 'High broadband energy 0.8–4 kHz — major leak pattern', source: 'simulated' },
]

export const alerts: PipelineAlert[] = [
  { id: 'AL-012', timestamp: '2026-12-09 16:30', severity: 'warning', segmentId: 'SEG-03', condition: 'small-leak', status: 'resolved', message: 'RMS 2.1× baseline, energy rise in 1.5–3 kHz band', source: 'simulated' },
  { id: 'AL-011', timestamp: '2026-12-08 11:02', severity: 'critical', segmentId: 'SEG-02', condition: 'major-leak', status: 'acknowledged', message: 'RMS 4.6× baseline, broadband turbulence detected', source: 'simulated' },
  { id: 'AL-010', timestamp: '2026-12-07 14:48', severity: 'warning', segmentId: 'SEG-04', condition: 'small-leak', status: 'resolved', message: 'Intermittent hiss near valve, 1.8 kHz peak', source: 'simulated' },
  { id: 'AL-009', timestamp: '2026-12-05 09:20', severity: 'info', segmentId: 'SEG-01', condition: 'normal', status: 'resolved', message: 'Sensor node reconnected after power cycle', source: 'simulated' },
]

export const conditionInfo: Record<
  LeakCondition,
  { label: string; description: string; signature: string }
> = {
  normal: {
    label: 'Normal',
    description: 'Steady flow with only background noise and pump hum.',
    signature: 'Low RMS, energy concentrated below 500 Hz.',
  },
  'small-leak': {
    label: 'Small Leak',
    description: 'Pinhole or hairline crack producing a narrow-band hiss.',
    signature: 'Moderate RMS rise, with a dominant peak near 2.2 kHz in the 1.5–3 kHz band.',
  },
  'major-leak': {
    label: 'Major Leak',
    description: 'Large opening producing strong turbulent flow noise.',
    signature: 'High RMS, with a dominant peak near 1.4 kHz in the 0.8–2 kHz band.',
  },
}

/**
 * Placeholder classifier scores (percent) for each test condition.
 * Will be replaced by the output of the TinyML model once it is trained.
 */
export const simulatedClassifierScores: Record<LeakCondition, Record<LeakCondition, number>> = {
  normal: { normal: 92, 'small-leak': 6, 'major-leak': 2 },
  'small-leak': { normal: 14, 'small-leak': 78, 'major-leak': 8 },
  'major-leak': { normal: 3, 'small-leak': 11, 'major-leak': 86 },
}
