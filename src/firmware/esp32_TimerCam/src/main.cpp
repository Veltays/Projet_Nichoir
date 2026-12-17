#include <Arduino.h>
#include "IR_driver.h"
#include "wifi_driver.h"
#include "clock_service.h"
#include "config_service.h"
#include "camera_service.h"
#include "low_usage_service.h"

#define PIR_PIN 13
#define BACKUP_WAKE_S (24UL * 3600) // réveil de secours : 24 h
#define PAUSE_MIN 1 // pause entre deux photos, en minutes

IrDriver ir(IR_PIN);
WifiService wifi;
ClockService clockService;                                // heure de la photo (à brancher sur le BM8563, horloge de la carte même em mode veille profonde)
CameraService camera;                                     // objet caméra
LowUsageService power; // gestion de la veille

void setup()
{
    Serial.begin(115200);

    power.begin(); // GPIO33 = 1 + libère les broches bloquées
    ir.begin();    // GPIO4 en sortie : allume la LED IR et efface la mémoire du PIR (CD4013)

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
                // envoi MQTT ici
            }
            camera.release(photo);             // libère la mémoire
        }

        WiFi.mode(WIFI_OFF);                   // coupe le wifi
        Serial.println("Pause RTC...");
        Serial.flush();
        power.powerOffFor(PAUSE_MIN);          // coupe tout ; sur batterie, le code s'arrête ici
    }
    else
    {
        Serial.println("Réveil : démarrage ou secours");
        ir.On();                               // impulsion de reset du CD4013
        delayMicroseconds(10);
        ir.Off();
        
        if (camera.begin()) camera.sleep();    // capteur en veille pendant l'attente du PIR
    }

    Serial.println("Dodo...");
    Serial.flush();                            // attend que le texte soit envoyé
    power.deepSleep(PIR_PIN, BACKUP_WAKE_S);   // dort jusqu'au PIR (ou 24 h)

}

void loop()
{ 

}
