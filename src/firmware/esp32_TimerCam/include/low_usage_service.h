#ifndef LOW_USAGE_SERVICE_H
#define LOW_USAGE_SERVICE_H
#include <Arduino.h>

class LowUsageService {
public:
    void begin();
    bool wokeUpByPir();                            // réveil causé par ext0 ?
    void deepSleep(uint8_t pirPin, uint64_t timerSeconds);  // s'endormir
};

#endif
