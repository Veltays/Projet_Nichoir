#include "camera_service.h"

// Broches de la caméra TimerCAM (soudées sur la carte)
#define CAM_PIN_PWDN  -1   // veille du capteur (non câblée)
#define CAM_PIN_RESET 15   // reset du capteur
#define CAM_PIN_XCLK  27   // horloge ESP32 -> capteur
#define CAM_PIN_SIOD  25   // réglages du capteur (SDA)
#define CAM_PIN_SIOC  23   // réglages du capteur (SCL)
#define CAM_PIN_D7 19      // D0-D7 : données de l'image
#define CAM_PIN_D6 36
#define CAM_PIN_D5 18
#define CAM_PIN_D4 39
#define CAM_PIN_D3  5
#define CAM_PIN_D2 34
#define CAM_PIN_D1 35
#define CAM_PIN_D0 32
#define CAM_PIN_VSYNC 22   // début d'une image
#define CAM_PIN_HREF  26   // ligne de pixels valide
#define CAM_PIN_PCLK  21   // horloge des pixels

bool CameraService::begin() {
    camera_config_t config = {};               // tous les réglages, mis à 0

    config.pin_pwdn     = CAM_PIN_PWDN;
    config.pin_reset    = CAM_PIN_RESET;
    config.pin_xclk     = CAM_PIN_XCLK;
    config.pin_sccb_sda = CAM_PIN_SIOD;
    config.pin_sccb_scl = CAM_PIN_SIOC;
    config.pin_d7 = CAM_PIN_D7;
    config.pin_d6 = CAM_PIN_D6;
    config.pin_d5 = CAM_PIN_D5;
    config.pin_d4 = CAM_PIN_D4;
    config.pin_d3 = CAM_PIN_D3;
    config.pin_d2 = CAM_PIN_D2;
    config.pin_d1 = CAM_PIN_D1;
    config.pin_d0 = CAM_PIN_D0;
    config.pin_vsync = CAM_PIN_VSYNC;
    config.pin_href  = CAM_PIN_HREF;
    config.pin_pclk  = CAM_PIN_PCLK;

    config.xclk_freq_hz = 20000000;            // horloge du capteur : 20 MHz
    config.ledc_timer   = LEDC_TIMER_0;        // timer réservé à la caméra
    config.ledc_channel = LEDC_CHANNEL_0;      // canal réservé à la caméra

    config.pixel_format = PIXFORMAT_JPEG;      // la caméra fabrique directement un JPEG
    config.frame_size   = FRAMESIZE_VGA;       // 640x480 : assez pour l'IA, rapide à envoyer
    config.jpeg_quality = 12;                  // 0 = meilleure, 63 = pire
    config.fb_count     = 1;                   // une seule photo en mémoire à la fois
    config.fb_location  = CAMERA_FB_IN_PSRAM;  // stockée dans la PSRAM (mémoire externe)
    config.grab_mode    = CAMERA_GRAB_LATEST;  // toujours prendre l'image la plus récente

    esp_err_t err = esp_camera_init(&config);  // démarre la caméra
    if (err != ESP_OK) {
        Serial.printf("Erreur caméra : 0x%x\n", err);
        return false;
    }

    Serial.println("Caméra prête");
    return true;
}

camera_fb_t* CameraService::capture() {
    // On jette 2 images : le capteur doit régler sa luminosité,
    // sinon la 1re photo est souvent verte ou sombre.
    for (int i = 0; i < 2; i++) {
        camera_fb_t* tmp = esp_camera_fb_get();
        if (tmp) esp_camera_fb_return(tmp);
    }

    camera_fb_t* fb = esp_camera_fb_get();     // la vraie photo
    if (!fb) {
        Serial.println("Erreur : photo ratée");
        return nullptr;
    }

    Serial.printf("Photo prise : %u octets (%ux%u)\n", fb->len, fb->width, fb->height);
    return fb;                                 // fb->buf = le JPEG, fb->len = sa taille
}

void CameraService::release(camera_fb_t* fb) {
    if (fb) esp_camera_fb_return(fb);          // rend la mémoire à la caméra
}

void CameraService::sleep() {
    sensor_t* s = esp_camera_sensor_get();           // accès aux registres du capteur
    if (s) {
        s->set_reg(s, 0x3008, 0x40, 0x40);           // bit 6 = veille logicielle
        Serial.printf("Capteur 0x3008 = 0x%02X\n", s->get_reg(s, 0x3008, 0xFF)); // vérif
    }
    esp_camera_deinit();                             // arrête XCLK et libère la mémoire
}
