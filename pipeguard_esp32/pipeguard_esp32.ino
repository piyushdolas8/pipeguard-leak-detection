#include <WiFi.h>
#include <HTTPClient.h>
#include <driver/i2s.h>
#include <arduinoFFT.h>

// ================= 1. EDIT THESE 3 LINES ONLY =================
const char* WIFI_SSID     = "iPhone";     // Must be 2.4 GHz Wi-Fi
const char* WIFI_PASSWORD = "Piyush1234";
const char* SERVER_URL    = "http://172.20.10.2:3000/api/telemetry"; // Replace with your laptop IP
// ==============================================================

// INMP441 Wiring Pins for Regular ESP32
#define I2S_WS   25
#define I2S_SCK  26
#define I2S_SD   33
#define I2S_PORT I2S_NUM_0

// Audio & FFT Settings (Matches your PIPEGUARD Dashboard)
#define SAMPLE_RATE 16000
#define FRAME_SIZE  512

double vReal[FRAME_SIZE];
double vImag[FRAME_SIZE];
float  waveform[FRAME_SIZE];
int32_t rawSamples[FRAME_SIZE];

ArduinoFFT<double> FFT = ArduinoFFT<double>(vReal, vImag, FRAME_SIZE, SAMPLE_RATE);

void setupI2S() {
  const i2s_config_t i2s_config = {
    .mode = (i2s_mode_t)(I2S_MODE_MASTER | I2S_MODE_RX),
    .sample_rate = SAMPLE_RATE,
    .bits_per_sample = I2S_BITS_PER_SAMPLE_32BIT,
    .channel_format = I2S_CHANNEL_FMT_ONLY_LEFT,
    .communication_format = I2S_COMM_FORMAT_STAND_I2S,
    .intr_alloc_flags = ESP_INTR_FLAG_LEVEL1,
    .dma_buf_count = 4,
    .dma_buf_len = FRAME_SIZE,
    .use_apll = false,
    .tx_desc_auto_clear = false,
    .fixed_mclk = 0
  };

  const i2s_pin_config_t pin_config = {
    .bck_io_num = I2S_SCK,
    .ws_io_num = I2S_WS,
    .data_out_num = I2S_PIN_NO_CHANGE,
    .data_in_num = I2S_SD
  };

  i2s_driver_install(I2S_PORT, &i2s_config, 0, NULL);
  i2s_set_pin(I2S_PORT, &pin_config);
  i2s_zero_dma_buffer(I2S_PORT);
}

void setup() {
  Serial.begin(115200);
  delay(500);

  WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
  Serial.print("Connecting to Wi-Fi");
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }
  Serial.println("\nWi-Fi Connected! IP: " + WiFi.localIP().toString());

  setupI2S();
  Serial.println("INMP441 I2S Microphone Ready.");
}

void loop() {
  size_t bytesRead = 0;
  i2s_read(I2S_PORT, &rawSamples, sizeof(rawSamples), &bytesRead, portMAX_DELAY);

  // 1. Remove DC offset & normalize 24-bit audio to [-1.0, 1.0]
  double mean = 0;
  for (int i = 0; i < FRAME_SIZE; i++) {
    mean += (double)(rawSamples[i] >> 8);
  }
  mean /= FRAME_SIZE;

  double sumSq = 0;
  float peak = 0.0f;

  for (int i = 0; i < FRAME_SIZE; i++) {
    double centered = ((double)(rawSamples[i] >> 8)) - mean;
    float norm = constrain((float)(centered / 8388608.0), -1.0f, 1.0f);
    waveform[i] = norm;
    vReal[i] = norm;
    vImag[i] = 0.0;

    sumSq += norm * norm;
    if (abs(norm) > peak) peak = abs(norm);
  }

  float rms = sqrt(sumSq / FRAME_SIZE);

  // 2. Compute Dominant Frequency via Hann-Windowed FFT
  FFT.windowing(FFTWindow::Hann, FFTDirection::Forward);
  FFT.compute(FFTDirection::Forward);
  FFT.complexToMagnitude();
  double dominantFreq = FFT.majorPeak();

  // 3. 3-Class Acoustic Leak Classifier
  String status = "Normal";
  float confidence = 0.95;

  if (rms > 0.18 && dominantFreq >= 800 && dominantFreq <= 2000) {
    status = "Major Leak";
    confidence = 0.92;
  } else if (rms > 0.06 && dominantFreq > 1500 && dominantFreq <= 3500) {
    status = "Small Leak";
    confidence = 0.86;
  } else if (rms > 0.25) {
    status = "Major Leak";
    confidence = 0.88;
  }

  Serial.printf("Class: %s | RMS: %.4f | Peak: %.4f | Freq: %.1f Hz\n",
                status.c_str(), rms, peak, dominantFreq);

  // 4. Build Exact JSON Packet for PIPEGUARD Dashboard
  if (WiFi.status() == WL_CONNECTED) {
    HTTPClient http;
    http.begin(SERVER_URL);
    http.addHeader("Content-Type", "application/json");

    String payload = "{";
    payload += "\"segment\":\"SEG-01\",";
    payload += "\"status\":\"" + status + "\",";
    payload += "\"confidence\":" + String(confidence, 2) + ",";
    payload += "\"rms\":" + String(rms, 4) + ",";
    payload += "\"peak\":" + String(peak, 4) + ",";
    payload += "\"dominant_freq\":" + String((int)dominantFreq) + ",";
    payload += "\"waveform\":[";
    for (int i = 0; i < FRAME_SIZE; i++) {
      payload += String(waveform[i], 4);
      if (i < FRAME_SIZE - 1) payload += ",";
    }
    payload += "]}";

    int httpCode = http.POST(payload);
    Serial.printf("Dashboard POST -> HTTP %d\n", httpCode);
    http.end();
  }

  delay(1000);
}
