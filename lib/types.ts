/** Where a value came from. Every displayed dataset should carry one of these. */
export type DataSource = 'simulated' | 'sensor'

export type LeakCondition = 'normal' | 'small-leak' | 'major-leak'

export type Severity = 'info' | 'warning' | 'critical'

export interface WaveformPoint {
  /** Time in milliseconds from the start of the frame. */
  t: number
  /** Normalised amplitude in the range -1 to 1. */
  amplitude: number
}

export interface SpectrumPoint {
  /** Frequency in Hz. */
  frequency: number
  /** Linear magnitude (0 to 1). */
  magnitude: number
  /** Magnitude in dB relative to full scale. */
  db: number
}

export interface BandEnergy {
  band: string
  /** Share of total spectral energy, in percent. */
  percent: number
}

export interface FrameAnalysis {
  rms: number
  peak: number
  crestFactor: number
  dominantFrequency: number
  spectrum: SpectrumPoint[]
  bands: BandEnergy[]
}

export interface PipelineSegment {
  id: string
  name: string
  sensorNode: string
  condition: LeakCondition
  source: DataSource
}

export interface PipelineEvent {
  id: string
  timestamp: string
  severity: Severity
  segmentId: string
  message: string
  source: DataSource
}

export interface PipelineAlert extends PipelineEvent {
  condition: LeakCondition
  status: 'open' | 'acknowledged' | 'resolved'
}

export interface TelemetryPacket {
  timestamp: string
  segment: string
  status: LeakCondition
  confidence: number
  rms: number
  peak: number
  dominant_freq: number
  waveform: number[]
}

export interface TelemetryAlert {
  id: string
  timestamp: string
  severity: Severity
  segmentId: string
  message: string
  condition: LeakCondition
  status: 'open' | 'resolved'
}
