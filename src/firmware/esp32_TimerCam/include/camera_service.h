#pragma once
#include <Arduino.h>
#include "esp_camera.h"

class CameraService {
public:
    bool begin();                      // configure et démarre la caméra, renvoie true si OK
    camera_fb_t* capture();            // prend une photo, renvoie l'image JPEG (ou nullptr si échec)
    void release(camera_fb_t* fb);     // libère la mémoire de la photo après usage
    void sleep();                      // capteur en veille logicielle + arrêt du driver
};