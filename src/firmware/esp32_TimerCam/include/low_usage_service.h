#ifndef LOW_USAGE_SERVICE_H
#define LOW_USAGE_SERVICE_H
#define IR_RESET_PIN 4
#include <Arduino.h>

class LowUsageService {
public:
    void begin();
    bool wokeUpByPir();                            // réveil causé par ext0 ?
    void deepSleep(uint8_t pirPin, uint64_t timerSeconds);  // s'endormir
    void powerOffFor(uint8_t minutes);              // coupe tout, l'horloge rallume après X min

private:
    void rtcWrite(uint8_t reg, uint8_t value);      // écrit un registre du BM8563
};

#endif
