import { NextResponse } from 'next/server'
import { recordTelemetry, telemetryStore } from '@/lib/telemetry-store'
import type { LeakCondition, TelemetryPacket } from '@/lib/types'

export const dynamic = 'force-dynamic'

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function parseStatus(value: unknown): LeakCondition | null {
  if (typeof value !== 'string') return null
  const status = value.trim().toLowerCase().replace(/[_-]/g, ' ')
  if (status === 'normal') return 'normal'
  if (status === 'small leak') return 'small-leak'
  if (status === 'major leak') return 'major-leak'
  return null
}

function isWaveform(value: unknown): value is number[] {
  return Array.isArray(value) &&
    value.length > 0 &&
    value.length <= 8192 &&
    value.every((sample: unknown) =>
      typeof sample === 'number' && Number.isFinite(sample) && sample >= -1 && sample <= 1
    )
}

function parsePacket(value: unknown): TelemetryPacket | null {
  if (!isRecord(value)) return null

 const status = parseStatus(value.status)
  const timestamp =
    typeof value.timestamp === 'string' && value.timestamp.trim() && Number.isFinite(Date.parse(value.timestamp))
      ? value.timestamp
      : new Date().toISOString()
  const { segment, confidence, rms, peak, dominant_freq: dominantFreq, waveform } = value
  if (
    typeof segment !== 'string' ||
    !segment.trim() ||
    segment.length > 80 ||
    !status ||
    typeof confidence !== 'number' ||
    !Number.isFinite(confidence) ||
    confidence < 0 ||
    confidence > 100 ||
    typeof rms !== 'number' ||
    !Number.isFinite(rms) ||
    rms < 0 ||
    typeof peak !== 'number' ||
    !Number.isFinite(peak) ||
    peak < 0 ||
    typeof dominantFreq !== 'number' ||
    !Number.isFinite(dominantFreq) ||
    dominantFreq < 0 ||
    dominantFreq > 8000 ||
    !isWaveform(waveform)
  ) {
    return null
  }

  return {
    timestamp,
    segment,
    status,
    confidence,
    rms,
    peak,
    dominant_freq: dominantFreq,
    waveform,
  }
}

export async function GET() {
  return NextResponse.json(
    { latest: telemetryStore.latest, alerts: telemetryStore.alerts },
    { headers: { 'Cache-Control': 'no-store' } },
  )
}

export async function POST(request: Request) {
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Request body must be valid JSON.' }, { status: 400 })
  }

  const packet = parsePacket(body)
  if (!packet) {
    return NextResponse.json(
      { error: 'Invalid telemetry packet. Check required fields and value ranges.' },
      { status: 400 },
    )
  }

  recordTelemetry(packet)
  return NextResponse.json(
    { accepted: true, latest: telemetryStore.latest, alerts: telemetryStore.alerts },
    { status: 201, headers: { 'Cache-Control': 'no-store' } },
  )
}
