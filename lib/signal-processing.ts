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

function fft(real: Float64Array, imaginary: Float64Array) {
  const n = real.length

  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1
    while ((j & bit) !== 0) {
      j ^= bit
      bit >>= 1
    }
    j ^= bit

    if (i < j) {
      const realValue = real[i]
      const imaginaryValue = imaginary[i]
      real[i] = real[j]
      imaginary[i] = imaginary[j]
      real[j] = realValue
      imaginary[j] = imaginaryValue
    }
  }

  for (let size = 2; size <= n; size *= 2) {
    const halfSize = size / 2
    const angle = (-2 * Math.PI) / size
    const stepReal = Math.cos(angle)
    const stepImaginary = Math.sin(angle)

    for (let start = 0; start < n; start += size) {
      let factorReal = 1
      let factorImaginary = 0

      for (let offset = 0; offset < halfSize; offset++) {
        const even = start + offset
        const odd = even + halfSize
        const productReal = factorReal * real[odd] - factorImaginary * imaginary[odd]
        const productImaginary = factorReal * imaginary[odd] + factorImaginary * real[odd]

        real[odd] = real[even] - productReal
        imaginary[odd] = imaginary[even] - productImaginary
        real[even] += productReal
        imaginary[even] += productImaginary

        const nextFactorReal = factorReal * stepReal - factorImaginary * stepImaginary
        factorImaginary = factorReal * stepImaginary + factorImaginary * stepReal
        factorReal = nextFactorReal
      }
    }
  }
}

/**
 * Single-sided magnitude spectrum using a Hann window and an FFT for frame sizes
 * that are powers of two. Other lengths retain the direct DFT path.
 */
export function magnitudeSpectrum(samples: number[], sampleRate = SAMPLE_RATE): SpectrumPoint[] {
  const n = samples.length
  const half = Math.floor(n / 2)
  const windowed = samples.map((x, i) => x * (0.5 - 0.5 * Math.cos((2 * Math.PI * i) / (n - 1))))
  const points: SpectrumPoint[] = []
  const isPowerOfTwo = n > 0 && (n & (n - 1)) === 0
  let real: Float64Array | undefined
  let imaginary: Float64Array | undefined

  if (isPowerOfTwo) {
    real = Float64Array.from(windowed)
    imaginary = new Float64Array(n)
    fft(real, imaginary)
  }

  for (let k = 1; k < half; k++) {
    let re: number
    let im: number

    if (real && imaginary) {
      re = real[k]
      im = imaginary[k]
    } else {
      re = 0
      im = 0
      for (let i = 0; i < n; i++) {
        const angle = (2 * Math.PI * k * i) / n
        re += windowed[i] * Math.cos(angle)
        im -= windowed[i] * Math.sin(angle)
      }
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
