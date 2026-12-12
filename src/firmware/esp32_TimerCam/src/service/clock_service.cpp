#include "clock_service.h"

void ClockService::begin() {
    // Fuseau horaire belge : CET (UTC+1) en hiver, CEST (UTC+2) en été
    configTzTime("CET-1CEST,M3.5.0,M10.5.0/3", "pool.ntp.org");
}

String ClockService::formatTime(const char* format) {
    struct tm timeInfo;

    if (!getLocalTime(&timeInfo))
        return "";

    char buffer[32];
    strftime(buffer, sizeof(buffer), format, &timeInfo);

    return String(buffer);
}

String ClockService::getTime() {
    return formatTime("%H:%M:%S");
}

String ClockService::getDate() {
    return formatTime("%d/%m/%Y");
}

time_t ClockService::getTimestamp() {
    return time(nullptr);
}