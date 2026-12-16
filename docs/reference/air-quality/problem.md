# Problem

A problem value, to compare with **last problem**.

```sig
UNBdevAirQuality.problem(UNBdevAirQuality.Problem.None)
```

## Parameters

* **value**: one of **no problem**, **still warming up**, **not zeroed yet**, **reading maxed out**, **zero not saved**.

## Returns

* The chosen problem. Put it in a **=** compare block with **last problem**
  to check whether the sensor had that problem.

## Example

```blocks
let airQualitySensor = UNBdevAirQuality.createAirQualitySensor(UNBdevAirQuality.Terminal.P2)
basic.forever(function () {
    serial.writeValue("raw", airQualitySensor.reading())
    if (airQualitySensor.lastProblem() == UNBdevAirQuality.Problem.MaxedOut) {
        basic.showString("DIVIDER")
    }
    basic.pause(1000)
})
```

## See also

**last problem**

```package
unbdev-air-quality=github:UNB-ECE/pxt-unbdev-air-quality
```
