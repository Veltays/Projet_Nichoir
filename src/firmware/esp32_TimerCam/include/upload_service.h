#ifndef UPLOAD_SERVICE_H
#define UPLOAD_SERVICE_H

#include <Arduino.h>

class UploadService {
private:
    const char* _url;                                        // adresse du récepteur sur le Pi

public:
    UploadService(const char* url);                          // constructeur
    bool sendPhoto(const uint8_t* jpeg, size_t len, uint16_t batteryMv); // true si le Pi répond 200
};

#endif