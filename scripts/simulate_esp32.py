#!/usr/bin/env python3
"""Send synthetic ESP32-S3-style acoustic packets to the PIPEGUARD API."""

import json
import math
import time
import urllib.error
import urllib.request
from datetime import datetime, timezone

API_URL = "http://localhost:3000/api/telemetry"
SAMPLE_RATE = 16000
FRAME_SIZE = 512
CONDITIONS = (
    ("Normal", 120, 0.14, 0.08),
    ("Small Leak", 2200, 0.58, 0.12),
    ("Major Leak", 1400, 0.72, 0.18),
)


def make_waveform(status, dominant_frequency, amplitude, noise_level, frame):
    samples = []
    for index in range(FRAME_SIZE):
        time_s = index / SAMPLE_RATE
        pump = 0.12 * math.sin(2 * math.pi * 120 * time_s)
        dominant = amplitude * math.sin(2 * math.pi * dominant_frequency * time_s)
        turbulence = 0.0
        if status != "Normal":
            band_low, band_high = ((1500, 3000) if status == "Small Leak" else (800, 2000))
            for tone_index in range(1, 5):
                frequency = band_low + ((frame * 173 + tone_index * 317) % (band_high - band_low))
                turbulence += 0.07 * math.sin(2 * math.pi * frequency * time_s + tone_index)
        background = noise_level * math.sin(2 * math.pi * (713 + index % 89) * time_s)
        samples.append(max(-1.0, min(1.0, pump + dominant + turbulence + background)))
    return samples


def main():
    frame = 0
    while True:
        status, dominant_frequency, amplitude, noise_level = CONDITIONS[frame % len(CONDITIONS)]
        waveform = make_waveform(status, dominant_frequency, amplitude, noise_level, frame)
        packet = {
            "timestamp": datetime.now(timezone.utc).isoformat(),
            "segment": "SEG-01",
            "status": status,
            "confidence": {"Normal": 0.96, "Small Leak": 0.82, "Major Leak": 0.91}[status],
            "rms": math.sqrt(sum(sample * sample for sample in waveform) / len(waveform)),
            "peak": max(abs(sample) for sample in waveform),
            "dominant_freq": dominant_frequency,
            "waveform": waveform,
        }
        request = urllib.request.Request(
            API_URL,
            data=json.dumps(packet).encode("utf-8"),
            headers={"Content-Type": "application/json"},
            method="POST",
        )
        try:
            with urllib.request.urlopen(request, timeout=5) as response:
                print(f"{status}: HTTP {response.status} - {packet['rms']:.3f} RMS - {dominant_frequency} Hz")
        except (urllib.error.URLError, TimeoutError) as error:
            print(f"Unable to send telemetry: {error}")
        frame += 1
        time.sleep(2)


if __name__ == "__main__":
    main()
