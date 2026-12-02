# Sensor voltage

Read the module's output voltage in millivolts.

```sig
UNBdevMQ135.createAirSensor(UNBdevMQ135.Terminal.P2).voltage()
```

## Returns

* The voltage at **AO** in millivolts, worked out from the pin reading and
  the divider ratio (1.5 by default, for the 10k/20k divider).

## Usage notes

Use it to compare with a multimeter. If you change the divider, set the new
ratio with **set voltage divider ratio**.

## Example

```blocks
let airSensor = UNBdevMQ135.createAirSensor(UNBdevMQ135.Terminal.P2)
basic.forever(function () {
    serial.writeValue("mV", airSensor.voltage())
    basic.pause(500)
})
```

## See also

**set voltage divider ratio**, **air reading**

```package
unbdev-air-quality=github:UNB-ECE/pxt-unbdev-air-quality
```
