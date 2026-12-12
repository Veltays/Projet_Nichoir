#include "wifi_driver.h"
#include "Timer_service.h"




WifiService::WifiService(TimerService timer){
    _timer = timer;

}

bool WifiService::connect(const char* ssid, const char* password, uint32_t timeoutMs) {
    WiFi.mode(WIFI_STA);
    WiFi.begin(ssid, password);

    Serial.println("Connexion au Wi-Fi...");

    uint32_t startTime = millis();

    while (!isConnected()) {
        if (millis() - startTime > timeoutMs) {
            Serial.println("\nEchec de la connexion Wi-Fi (timeout)");
            return false;
        }

        delay(500);
        Serial.print(".");
    }

    Serial.printf(
        "\nWi-Fi connecté !\n"
        "Adresse IP : %s\n",
        getIP().toString().c_str()
    );

    return true;
}

void WifiService::disconnect() {
    WiFi.disconnect();
}

bool WifiService::isConnected() {
    return WiFi.status() == WL_CONNECTED;
}

IPAddress WifiService::getIP() {
    return WiFi.localIP();
}