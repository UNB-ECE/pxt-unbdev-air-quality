# Set voltage divider ratio

Tell the extension which voltage divider is on the signal wire.

```sig
UNBdevMQ135.createAirSensor(UNBdevMQ135.Terminal.P2).setDividerRatio(1.5)
```

## Parameters

* **ratio**: 1 to 10. Default **1.5**, for 10 kΩ from AO to the pin and 20 kΩ
  from the pin to GND. Values outside that range are ignored.

## Usage notes

The ratio is (top resistor + bottom resistor) ÷ bottom resistor. It only
changes **sensor voltage (mV)**; **pollution** compares readings with each
other and does not need it.

## Example

```blocks
let airSensor = UNBdevMQ135.createAirSensor(UNBdevMQ135.Terminal.P2)
airSensor.setDividerRatio(1.5)
basic.forever(function () {
    serial.writeValue("mV", airSensor.voltage())
    basic.pause(500)
})
```

## See also

**sensor voltage (mV)**

```package
unbdev-air-quality=github:UNB-ECE/pxt-unbdev-air-quality
```
