# Raw reading

Read the raw value from the MQ135.

```sig
UNBdevAirQuality.createAirQualitySensor(UNBdevAirQuality.Terminal.P2).reading()
```

## Returns

* A whole number from **0** to **1023**: the average of ten samples. **Worse
  air reads higher.**

## Usage notes

The number depends on the module's load resistor and the divider, so compare
readings with each other rather than with other boards. A reading of 1020 or
more means the divider is missing (**last problem** is **reading maxed out**).

## Example

```blocks
let airQualitySensor = UNBdevAirQuality.createAirQualitySensor(UNBdevAirQuality.Terminal.P2)
basic.forever(function () {
    serial.writeValue("air", airQualitySensor.reading())
    basic.pause(500)
})
```

## See also

**pollution**, **voltage (mV)**

```package
unbdev-air-quality=github:UNB-ECE/pxt-unbdev-air-quality
```
