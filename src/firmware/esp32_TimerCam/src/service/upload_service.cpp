#include "upload_service.h"
#include <HTTPClient.h>

UploadService::UploadService(const char* url) {
    _url = url;                                              // mémorise l'adresse du Pi
}

bool UploadService::sendPhoto(const uint8_t* jpeg, size_t len, uint16_t batteryMv) {
    HTTPClient http;
    http.begin(_url);                                        // prépare la connexion
    http.setTimeout(10000);                                  // abandonne après 10 s
    http.addHeader("Content-Type", "image/jpeg");            // on envoie un JPEG brut
    http.addHeader("X-Battery-mV", String(batteryMv));       // tension batterie

    int code = http.POST((uint8_t*)jpeg, len);               // envoie la photo
    Serial.printf("Envoi photo : code %d\n", code);          // 200 = reçu, <0 = erreur réseau
    http.end();                                              // ferme la connexion

    return code == 200;
}
