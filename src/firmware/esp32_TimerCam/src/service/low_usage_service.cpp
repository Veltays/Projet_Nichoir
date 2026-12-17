#include "low_usage_service.h"
#include <esp_sleep.h>
#include <driver/gpio.h>
#include <Wire.h>

#define RTC_ADDR 0x51 // adresse I2C du BM8563
#define RTC_SDA 12
#define RTC_SCL 14
#define POWER_HOLD_PIN 33

#define CLOCK_CTRL2_REG   0x01 // registre de contrôle 2 : autorise l'horloge à rallumer la carte (broche RTC_ALM)
#define CLOCK_TIMER_REG   0x0E // registre de contrôle du minuteur : marche/arrêt et unité de comptage
#define CLOCK_MINUTES_REG 0x0F // registre de valeur du minuteur : nombre de minutes à compter

#define WAKE_NO       0x00 // bit TIE = 0 : le minuteur ne rallume pas la carte
#define WAKE_YES      0x01 // bit TIE = 1 : à 0, le minuteur active RTC_ALM et rallume la carte
#define TIMER_STOPPED 0x03 // bit TE = 0 : minuteur arrêté, unité = minute
#define TIMER_RUNNING 0x83 // bit TE = 1 : minuteur lancé, unité = minute

void LowUsageService::begin() {
    gpio_hold_dis((gpio_num_t)IR_PIN);           // libère GPIO4 après le réveil
    gpio_hold_dis((gpio_num_t)POWER_HOLD_PIN);   // libère GPIO33 après le réveil
    gpio_deep_sleep_hold_dis();
    pinMode(POWER_HOLD_PIN, OUTPUT);
    digitalWrite(POWER_HOLD_PIN, HIGH);          // rester alimenté sur batterie
    Wire.begin(RTC_SDA, RTC_SCL);  // bus I2C vers l'horloge
    rtcWrite(CLOCK_CTRL2_REG, WAKE_NO);         // efface le réveil, sinon la carte reste allumée
    rtcWrite(CLOCK_TIMER_REG, TIMER_STOPPED);   // arrête le minuteur
}

bool LowUsageService::wokeUpByPir() {
    return esp_sleep_get_wakeup_cause() == ESP_SLEEP_WAKEUP_EXT0; // true si réveil par le PIR
}

void LowUsageService::deepSleep(uint8_t pirPin, uint64_t timerSeconds) {
    gpio_hold_en((gpio_num_t)IR_PIN);            // GPIO4 bloqué à 0 pendant la veille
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
    rtcWrite(CLOCK_TIMER_REG, TIMER_STOPPED);   // arrête le minuteur
    rtcWrite(CLOCK_MINUTES_REG, minutes);       // règle la durée
    rtcWrite(CLOCK_CTRL2_REG, WAKE_YES);        // autorise le réveil de la carte
    rtcWrite(CLOCK_TIMER_REG, TIMER_RUNNING);   // lance le minuteur
    digitalWrite(POWER_HOLD_PIN, LOW); // coupe tout (sur batterie)
    delay(1000);                   // sur batterie, on n'arrive jamais ici

    gpio_hold_en((gpio_num_t)IR_PIN);                          // sur USB : GPIO4 bloqué à 0
    gpio_deep_sleep_hold_en();
    esp_sleep_enable_timer_wakeup(minutes * 60ULL * 1000000ULL); // sur USB : on imite la pause
    esp_deep_sleep_start();
}