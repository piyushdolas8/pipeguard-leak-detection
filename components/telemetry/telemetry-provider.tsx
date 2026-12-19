'use client'

import { createContext, useContext, useEffect, useState } from 'react'
import type { TelemetryAlert, TelemetryPacket } from '@/lib/types'

interface TelemetryContextValue {
  latest: TelemetryPacket | null
  alerts: TelemetryAlert[]
  error: string | null
}

const TelemetryContext = createContext<TelemetryContextValue | null>(null)

export function TelemetryProvider({ children }: { children: React.ReactNode }) {
  const [latest, setLatest] = useState<TelemetryPacket | null>(null)
  const [alerts, setAlerts] = useState<TelemetryAlert[]>([])
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let active = true

    async function poll() {
      try {
        const response = await fetch('/api/telemetry', { cache: 'no-store' })
        if (!response.ok) throw new Error(`Request failed (${response.status})`)
        const data = (await response.json()) as {
          latest: TelemetryPacket | null
          alerts: TelemetryAlert[]
        }
        if (!active) return
        setLatest(data.latest)
        setAlerts(data.alerts)
        setError(null)
      } catch (pollError) {
        if (!active) return
        setError(pollError instanceof Error ? pollError.message : 'Unknown telemetry error')
      }
    }

    void poll()
    const intervalId = window.setInterval(() => void poll(), 1000)
    return () => {
      active = false
      window.clearInterval(intervalId)
    }
  }, [])

  return (
    <TelemetryContext.Provider value={{ latest, alerts, error }}>
      {children}
    </TelemetryContext.Provider>
  )
}

export function useTelemetry() {
  const context = useContext(TelemetryContext)
  if (!context) throw new Error('useTelemetry must be used within TelemetryProvider')
  return context
}
