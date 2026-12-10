/**
 * REAL SENSOR DATA (not yet connected).
 *
 * This module is the single place where data from the ESP32-S3 + INMP441
 * node should enter the dashboard. Keep it separate from `lib/simulated/`.
 *
 * Planned flow:
 *   INMP441 --I2S--> ESP32-S3 --Wi-Fi (HTTP/WebSocket)--> this module --> UI
 *
 * Until hardware is connected, `SENSOR_CONNECTED` is false and the UI
 * falls back to the simulated generator.
 */
import type { LeakCondition } from '../types'

export const SENSOR_CONNECTED = false

export interface SensorFrame {
  nodeId: string
  receivedAt: string
  sampleRate: number
  samples: number[]
  /** Label predicted on-device by the TinyML model, if available. */
  predictedCondition?: LeakCondition
}

export async function fetchLatestSensorFrame(): Promise<SensorFrame | null> {
  // TODO: replace with a request to the ESP32-S3 endpoint once firmware is ready.
  return null
}
