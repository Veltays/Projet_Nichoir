#include "low_usage_service.h"
#include <esp_sleep.h>
#include <driver/gpio.h>
#include <Wire.h>

#define RTC_ADDR 0x51 // adresse I2C du BM8563
#define RTC_SDA 12
#define RTC_SCL 14
#define POWER_HOLD_PIN 33

void LowUsageService::begin() {
    gpio_hold_dis((gpio_num_t)IR_RESET_PIN);     // libère GPIO4 après le réveil
    gpio_hold_dis((gpio_num_t)POWER_HOLD_PIN);   // libère GPIO33 après le réveil
    gpio_deep_sleep_hold_dis();
    pinMode(POWER_HOLD_PIN, OUTPUT);
    digitalWrite(POWER_HOLD_PIN, HIGH);          // rester alimenté sur batterie
    Wire.begin(RTC_SDA, RTC_SCL);  // bus I2C vers l'horloge
    rtcWrite(0x01, 0x00);          // efface l'alarme, sinon elle garde la carte allumée
    rtcWrite(0x0E, 0x03);          // minuteur arrêté
}

bool LowUsageService::wokeUpByPir() {
    return esp_sleep_get_wakeup_cause() == ESP_SLEEP_WAKEUP_EXT0; // true si réveil par le PIR
}

void LowUsageService::deepSleep(uint8_t pirPin, uint64_t timerSeconds) {
    gpio_hold_en((gpio_num_t)IR_RESET_PIN);      // GPIO4 bloqué à 0 pendant la veille
    gpio_hold_en((gpio_num_t)POWER_HOLD_PIN);    // GPIO33 bloqué à 1 pendant la veille
    gpio_deep_sleep_hold_en();
    esp_sleep_enable_ext0_wakeup((gpio_num_t)pirPin, 1);      // réveil quand Q1 = 1
    esp_sleep_enable_timer_wakeup(timerSeconds * 1000000ULL); // réveil de secours
    esp_deep_sleep_start();
}

void LowUsageService::rtcWrite(uint8_t reg, uint8_t value) {
    Wire.beginTransmission(RTC_ADDR);
    Wire.write(reg);               // numéro du registre
    Wire.write(value);             // valeur à écrire
    Wire.endTransmission();
}

void LowUsageService::powerOffFor(uint8_t minutes) {
    rtcWrite(0x0E, 0x03);          // minuteur arrêté, unité = 1 minute
    rtcWrite(0x0F, minutes);       // durée de la pause
    rtcWrite(0x01, 0x01);          // alarme du minuteur autorisée
    rtcWrite(0x0E, 0x83);          // minuteur démarré
    digitalWrite(POWER_HOLD_PIN, LOW); // coupe tout (sur batterie)
    delay(1000);                   // sur batterie, on n'arrive jamais ici

    gpio_hold_en((gpio_num_t)IR_RESET_PIN);                    // sur USB : GPIO4 bloqué à 0
    gpio_deep_sleep_hold_en();
    esp_sleep_enable_timer_wakeup(minutes * 60ULL * 1000000ULL); // sur USB : on imite la pause
    esp_deep_sleep_start();
}