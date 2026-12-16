# Voltage

Read the module's output voltage in millivolts.

```sig
UNBdevAirQuality.createAirQualitySensor(UNBdevAirQuality.Terminal.P2).voltage()
```

## Returns

* The voltage at **AO** in millivolts, worked out from the pin reading and
  the divider ratio (1.5 by default, for the 10k/20k divider).

## Usage notes

Use it to compare with a multimeter. If you change the divider, set the new
ratio with **set divider ratio**.

## Example

```blocks
let airQualitySensor = UNBdevAirQuality.createAirQualitySensor(UNBdevAirQuality.Terminal.P2)
basic.forever(function () {
    serial.writeValue("mV", airQualitySensor.voltage())
    basic.pause(500)
})
```

## See also

**set divider ratio**, **raw reading**

```package
unbdev-air-quality=github:UNB-ECE/pxt-unbdev-air-quality
```
