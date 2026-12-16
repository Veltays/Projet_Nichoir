#include <Arduino.h>
#include "PIR_driver.h"
#include "IR_driver.h"
#include "Timer_service.h"
#include "wifi_driver.h"
#include "clock_service.h"
#include "config_service.h"
#include "camera_service.h"
#include "upload_service.h"

#define PIR_PIN 13
#define IR_LED_PIN 4

TimerService timer;
PirDriver pir(PIR_PIN, timer);
IrDriver ir(IR_LED_PIN, timer);
WifiService wifi(timer);
ClockService clockService;
CameraService camera;                                     // objet caméra
UploadService upload("http://192.168.2.104:8000/upload"); // récepteur sur le Pi

void setup()
{
    Serial.begin(115200);

    pinMode(33, OUTPUT);    // maintien alim batterie
    digitalWrite(33, HIGH); // sans ça la carte se coupe sur batterie

    pir.begin();
    ir.begin();
    camera.begin(); // démarre la caméra
    if (wifi.connect(ConfigService::getSsid(1), ConfigService::getPassword(1)))
    {
        clockService.begin();
    }

}

void loop()
{

    if (pir.isMotionDetected())
    {

        Serial.println(clockService.getTime());
        Serial.println("------------");
        ir.On();                               // LED IR allumée pendant la photo
        camera_fb_t *photo = camera.capture(); // prend la photo
        ir.Off();                              // LED IR éteinte, même si la photo a raté
        if (photo)
        {                           // si la photo a réussi
            uint16_t batteryMv = 0; // pas encore de lecture batterie
            if (wifi.isConnected())
            { // envoie seulement si le Wi-Fi est là
                upload.sendPhoto(photo->buf, photo->len, batteryMv);
            }
            else
            {
                Serial.println("Wi-Fi absent, photo non envoyée");
            }
            camera.release(photo); // libère la mémoire
        }
    }
    else
    {
        Serial.print("Aucun mouvement détecté à : ");
        Serial.println(clockService.getTime());
        Serial.println("------------");
    }

    timer.sleep(200);
}
