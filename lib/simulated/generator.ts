/**
 * SIMULATED DATA ONLY.
 * Generates synthetic acoustic frames that roughly imitate what an INMP441
 * microphone clamped to a pipe might record. The model is a simplification
 * for UI demonstration and has not been validated against real recordings.
 */
import { FRAME_SIZE, SAMPLE_RATE } from '../signal-processing'
import type { LeakCondition } from '../types'

interface ConditionProfile {
  /** Standard deviation of broadband background noise. */
  noise: number
  /** Amplitude of the 120 Hz pump hum and its harmonic. */
  hum: number
  /** Frequency range (Hz) where leak turbulence energy is added. */
  leakBand: [number, number] | null
  leakAmplitude: number
  leakTones: number
}

export const CONDITION_PROFILES: Record<LeakCondition, ConditionProfile> = {
  normal: { noise: 0.02, hum: 0.06, leakBand: null, leakAmplitude: 0, leakTones: 0 },
  'small-leak': { noise: 0.04, hum: 0.06, leakBand: [1200, 2600], leakAmplitude: 0.06, leakTones: 6 },
  'major-leak': { noise: 0.09, hum: 0.06, leakBand: [800, 4200], leakAmplitude: 0.14, leakTones: 10 },
}

/** Small deterministic PRNG so server and client render identical frames. */
function mulberry32(seed: number) {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function gaussian(random: () => number): number {
  const u = Math.max(random(), 1e-9)
  const v = random()
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v)
}

export function generateSimulatedFrame(
  condition: LeakCondition,
  seed = 1,
  frameSize = FRAME_SIZE,
  sampleRate = SAMPLE_RATE,
): number[] {
  const profile = CONDITION_PROFILES[condition]
  const random = mulberry32(seed * 7919 + condition.length)

  const humPhase = random() * Math.PI * 2
  const tones = Array.from({ length: profile.leakTones }, () => {
    const [lo, hi] = profile.leakBand ?? [0, 0]
    return {
      frequency: lo + random() * (hi - lo),
      phase: random() * Math.PI * 2,
      amplitude: profile.leakAmplitude * (0.5 + random() * 0.5),
    }
  })

  const samples: number[] = []
  for (let i = 0; i < frameSize; i++) {
    const t = i / sampleRate
    let x = profile.noise * gaussian(random)
    x += profile.hum * Math.sin(2 * Math.PI * 120 * t + humPhase)
    x += profile.hum * 0.4 * Math.sin(2 * Math.PI * 240 * t + humPhase)
    for (const tone of tones) {
      x += tone.amplitude * Math.sin(2 * Math.PI * tone.frequency * t + tone.phase)
    }
    samples.push(Math.max(-1, Math.min(1, x)))
  }
  return samples
}
