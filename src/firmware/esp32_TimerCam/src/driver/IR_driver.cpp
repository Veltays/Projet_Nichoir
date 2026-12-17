
#include "IR_driver.h"
/* CONSTRUCTEUR */

IrDriver::IrDriver(uint8_t irPin)
{
    setIrPin(irPin);
}


/** INITIALISATION */
void IrDriver::begin()
{
    pinMode(getIrPin(), OUTPUT);
}


/* METIER */
void IrDriver::On()
{
    digitalWrite(getIrPin(), HIGH);
}

void IrDriver::Off()
{
    digitalWrite(getIrPin(), LOW);
}


/* ACCESSEUR */
uint8_t IrDriver::getIrPin()
{
    return _IrPin;
}

void IrDriver::setIrPin(uint8_t irPin)
{
    _IrPin = irPin;
}