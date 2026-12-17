#ifndef WIFI_DRIVER_H
#define WIFI_DRIVER_H

#include <Arduino.h>
#include <WiFi.h>



class WifiService {

    public:
        bool connect(const char* ssid, const char* password, uint32_t timeoutMs = 15000);
        bool isConnected();
        IPAddress getIP();
};

#endif