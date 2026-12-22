<div align="center">

# 🛡️ PIPEGUARD
### Smart Industrial Pipeline Structural Integrity & Acoustic Leak Detection System

🔗 **[Live Dashboard (Vercel)](https://pipeguard-dashboard-build.vercel.app/)** &nbsp;•&nbsp; 📚 **[DOI: 10.5281/zenodo.25532369](https://doi.org)** &nbsp;•&nbsp; 🔌 **ESP32 + INMP441 I2S** &nbsp;•&nbsp; 📊 **16 kHz FFT DSP** &nbsp;•&nbsp; 🖥️ **Next.js + TypeScript** &nbsp;•&nbsp; 🚧 **Prototype In Progress**

*Non-invasive, real-time acoustic vibration monitoring for early micro-leak detection in industrial pipelines.*

</div>

---

## 🏗️ System Architecture

```text
┌──────────────────────┐      I2S Digital Audio       ┌──────────────────────────────────┐
│  INMP441 MEMS Mic    │ ───────────────────────────► │       ESP32 / ESP32-S3 Edge      │
│  (Pipe Surface Coup.)│   16 kHz | 24-bit | WS/SCK   │  • 512-Sample Hann Window FFT    │
└──────────────────────┘                              │  • RMS, Peak & Spectral Centroid │
                                                      │  • TinyML 3-Class Classification │
                                                      └─────────────────┬────────────────┘
                                                                        │ HTTP POST (JSON)
                                                                        ▼
┌──────────────────────┐      Live Polling API        ┌──────────────────────────────────┐
│  Next.js SCADA UI    │ ◄─────────────────────────── │   /api/telemetry Ingestion Hub   │
│  • Acoustic Spectrum │      250ms–500ms Refresh     │  • Real-time State & Alert Log   │
│  • Severity Alerts   │                              │  • Python Hardware Simulator       │
└──────────────────────┘                              └──────────────────────────────────┘
```

## 🎯 Acoustic Leak Signatures & Classification

| Pipeline State | Dominant Frequency Band | Acoustic Characteristics | Dashboard Severity |
| :--- | :--- | :--- | :--- |
| **Normal Flow** | `< 800 Hz` | Smooth laminar baseline pipe vibration | 🟢 `NORMAL` |
| **Small Pinhole Leak** | `~2,100 – 2,300 Hz` | High-frequency pressurized hissing | 🟡 `WARNING / SMALL LEAK` |
| **Major Rupture / Leak** | `~1,350 – 1,500 Hz` | Broadband turbulent cavitation noise | 🔴 `CRITICAL / MAJOR LEAK` |

## 🔌 Hardware Wiring (`INMP441` → `ESP32`)

| INMP441 Pin | ESP32 GPIO | Protocol / Role | Connection Notes |
| :--- | :--- | :--- | :--- |
| **VDD** | `3V3` | Power Supply | 3.3V regulated rail only (do not use 5V) |
| **GND** | `GND` | Common Ground | Shared ground reference |
| **L/R** | `GND` | Channel Select | Pulled LOW for Left I2S channel |
| **WS** | `GPIO 25` | I2S Word Select | Left/Right frame clock |
| **SCK** | `GPIO 26` | I2S Serial Clock | Continuous bit clock |
| **SD** | `GPIO 33` | I2S Serial Data | Digital PCM audio stream |

## 📂 Repository Structure

```text
pipeguard-leak-detection/
├── app/                    # Next.js SCADA pages & /api/telemetry route
├── components/             # Live waveform, FFT spectrum & alert cards
├── lib/                    # Telemetry state store & DSP utility helpers
├── pipeguard_esp32/        # ESP32 I2S acquisition & FFT C++ firmware (.ino)
├── public/                 # Architecture diagrams & UI assets
└── scripts/                # simulate_esp32.py offline telemetry emulator
```

## 🚀 Quick Start

```bash
# 1. Install dependencies and start the SCADA Dashboard
npm install
npm run dev

# 2. (Optional) Run the Python Hardware Simulator without physical hardware
python scripts/simulate_esp32.py
```

---

<div align="center">

**Developed by [Piyush Dinesh Dolas](https://github.com)**  
Department of Electronics & Computer Engineering • Zeal College of Engineering & Research (ZCOER), Pune

</div>
