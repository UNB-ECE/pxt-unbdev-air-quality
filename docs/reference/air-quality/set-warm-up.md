# Set warm-up time

Set how long the heater needs after the board starts, in seconds.

```sig
UNBdevAirQuality.createAirQualitySensor(UNBdevAirQuality.Terminal.P2).setWarmUp(120)
```

## Parameters

* **seconds**: 0 to 600. Default **120**. Values outside that range are
  ignored.

## Usage notes

**is airQualitySensor warmed up?** and **zero in fresh air** use this time. Set **0** to
skip the wait while testing the wiring; readings will drift at first.

## Example

Skip the warm-up while checking the wiring.

```blocks
let airQualitySensor = UNBdevAirQuality.createAirQualitySensor(UNBdevAirQuality.Terminal.P2)
airQualitySensor.setWarmUp(0)
airQualitySensor.zeroInFreshAir()
basic.forever(function () {
    basic.showNumber(airQualitySensor.pollution())
    basic.pause(1000)
})
```

## See also

**is airQualitySensor warmed up?**, **zero in fresh air**

```package
unbdev-air-quality=github:UNB-ECE/pxt-unbdev-air-quality
```
