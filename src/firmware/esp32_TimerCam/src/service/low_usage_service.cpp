#include "low_usage_service.h"
#include <esp_sleep.h>
#include <driver/gpio.h>

#define POWER_HOLD_PIN 33

void LowUsageService::begin() {
    gpio_hold_dis((gpio_num_t)POWER_HOLD_PIN);   // libérer le maintien posé avant la veille
    gpio_deep_sleep_hold_dis();
    pinMode(POWER_HOLD_PIN, OUTPUT);
    digitalWrite(POWER_HOLD_PIN, HIGH);          // rester alimenté sur batterie
}

bool LowUsageService::wokeUpByPir() {
    // Retourne true si l'ESP32 a été réveillé du deep sleep par le PIR (mouvement détecté)
    return esp_sleep_get_wakeup_cause() == ESP_SLEEP_WAKEUP_EXT0;
}

void LowUsageService::deepSleep(uint8_t pirPin, uint64_t timerSeconds) {
    gpio_hold_en((gpio_num_t)POWER_HOLD_PIN);    // GPIO33 reste à 1 pendant la veille
    gpio_deep_sleep_hold_en();
    esp_sleep_enable_ext0_wakeup((gpio_num_t)pirPin, 1);      // réveil quand Q1 = 1
    esp_sleep_enable_timer_wakeup(timerSeconds * 1000000ULL); // réveil de secours
    esp_deep_sleep_start();
}