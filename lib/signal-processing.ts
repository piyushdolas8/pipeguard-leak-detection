/**
 * Signal processing helpers.
 * These functions are source-agnostic: they work the same on simulated
 * frames and on real frames received from the ESP32-S3 + INMP441.
 */
import type { BandEnergy, FrameAnalysis, SpectrumPoint, WaveformPoint } from './types'

export const SAMPLE_RATE = 16000
export const FRAME_SIZE = 512

export const FREQUENCY_BANDS = [
  { band: '0–500 Hz', min: 0, max: 500 },
  { band: '0.5–1.5 kHz', min: 500, max: 1500 },
  { band: '1.5–3 kHz', min: 1500, max: 3000 },
  { band: '3–5 kHz', min: 3000, max: 5000 },
  { band: '5–8 kHz', min: 5000, max: 8000 },
]

export function rms(samples: number[]): number {
  if (samples.length === 0) return 0
  const sumOfSquares = samples.reduce((sum, x) => sum + x * x, 0)
  return Math.sqrt(sumOfSquares / samples.length)
}

export function peak(samples: number[]): number {
  return samples.reduce((max, x) => Math.max(max, Math.abs(x)), 0)
}

export function crestFactor(samples: number[]): number {
  const r = rms(samples)
  return r === 0 ? 0 : peak(samples) / r
}

export function toWaveformPoints(samples: number[], sampleRate = SAMPLE_RATE): WaveformPoint[] {
  return samples.map((amplitude, i) => ({
    t: Number(((i / sampleRate) * 1000).toFixed(3)),
    amplitude: Number(amplitude.toFixed(4)),
  }))
}

/**
 * Single-sided magnitude spectrum using a Hann-windowed DFT.
 * A plain DFT is used for readability; replace with an FFT for large frames.
 */
export function magnitudeSpectrum(samples: number[], sampleRate = SAMPLE_RATE): SpectrumPoint[] {
  const n = samples.length
  const half = Math.floor(n / 2)
  const windowed = samples.map((x, i) => x * (0.5 - 0.5 * Math.cos((2 * Math.PI * i) / (n - 1))))
  const points: SpectrumPoint[] = []

  for (let k = 1; k < half; k++) {
    let re = 0
    let im = 0
    for (let i = 0; i < n; i++) {
      const angle = (2 * Math.PI * k * i) / n
      re += windowed[i] * Math.cos(angle)
      im -= windowed[i] * Math.sin(angle)
    }
    const magnitude = (4 * Math.sqrt(re * re + im * im)) / n
    points.push({
      frequency: Math.round((k * sampleRate) / n),
      magnitude: Number(magnitude.toFixed(5)),
      db: Number((20 * Math.log10(magnitude + 1e-5)).toFixed(1)),
    })
  }
  return points
}

export function dominantFrequency(spectrum: SpectrumPoint[]): number {
  let best = spectrum[0]
  for (const point of spectrum) {
    if (point.magnitude > best.magnitude) best = point
  }
  return best?.frequency ?? 0
}

export function bandEnergy(spectrum: SpectrumPoint[]): BandEnergy[] {
  const energies = FREQUENCY_BANDS.map(({ band, min, max }) => ({
    band,
    energy: spectrum
      .filter((p) => p.frequency >= min && p.frequency < max)
      .reduce((sum, p) => sum + p.magnitude * p.magnitude, 0),
  }))
  const total = energies.reduce((sum, b) => sum + b.energy, 0) || 1
  return energies.map(({ band, energy }) => ({
    band,
    percent: Number(((energy / total) * 100).toFixed(1)),
  }))
}

export function analyzeFrame(samples: number[], sampleRate = SAMPLE_RATE): FrameAnalysis {
  const spectrum = magnitudeSpectrum(samples, sampleRate)
  return {
    rms: rms(samples),
    peak: peak(samples),
    crestFactor: crestFactor(samples),
    dominantFrequency: dominantFrequency(spectrum),
    spectrum,
    bands: bandEnergy(spectrum),
  }
}
