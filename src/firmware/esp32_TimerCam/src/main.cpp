#include <Arduino.h>
#include "PIR_driver.h"
#include "IR_driver.h"
#include "Timer_service.h"
#include "wifi_driver.h"
#include "clock_service.h"
#include "config_service.h"
#include "camera_service.h"
#include "upload_service.h"
#include "low_usage_service.h"

#define PIR_PIN 13
#define IR_LED_PIN 4
#define BACKUP_WAKE_S (24UL * 3600) // réveil de secours : 24 h
#define PAUSE_MIN 1 // pause entre deux photos : 5 à 6 min

TimerService timer;
PirDriver pir(PIR_PIN, timer);
IrDriver ir(IR_LED_PIN, timer);
WifiService wifi(timer);
ClockService clockService;
CameraService camera;                                     // objet caméra
UploadService upload("http://192.168.2.104:8000/upload"); // récepteur sur le Pi
LowUsageService power; // gestion de la veille

void setup()
{
    Serial.begin(115200);

    power.begin(); // GPIO33 = 1 + libère les broches bloquées
    ir.begin();    // LED IR off + reset de la bascule

    if (power.wokeUpByPir())
    {
        Serial.println("Réveil : PIR");
        camera.begin();                        // démarre la caméra
        ir.On();                               // LED IR on + reset de la bascule
        camera_fb_t *photo = camera.capture(); // prend la photo
        ir.Off();                              // LED IR off
        if (photo)
        {
            if (wifi.connect(ConfigService::getSsid(1), ConfigService::getPassword(1)))
            {
                upload.sendPhoto(photo->buf, photo->len, 0); // batterie à 0 pour l'instant
            }
            camera.release(photo);             // libère la mémoire
        }

        WiFi.mode(WIFI_OFF);                   // coupe le wifi
        Serial.println("Pause RTC...");
        Serial.flush();
        power.powerOffFor(PAUSE_MIN);          // coupe tout, l'horloge rallume dans PAUSE_MIN minutes
    }
    else
    {
        Serial.println("Réveil : démarrage ou secours");
        ir.On();                               // impulsion de reset du CD4013
        delayMicroseconds(10);
        ir.Off();
    }

    WiFi.mode(WIFI_OFF);                       // coupe le wifi avant de dormir
    Serial.println("Dodo...");
    Serial.flush();                            // attend que le texte soit envoyé
    power.deepSleep(PIR_PIN, BACKUP_WAKE_S);   // dort jusqu'au PIR (ou 24 h)

}

void loop()
{ 

}
