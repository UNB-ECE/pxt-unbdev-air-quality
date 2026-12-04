# Set warm-up time

Set how long the heater needs after the board starts, in seconds.

```sig
UNBdevMQ135.createAirSensor(UNBdevMQ135.Terminal.P2).setWarmUp(120)
```

## Parameters

* **seconds**: 0 to 600. Default **120**. Values outside that range are
  ignored.

## Usage notes

**is airSensor warmed up?** and **zero in fresh air** use this time. Set **0** to
skip the wait while testing the wiring; readings will drift at first.

## Example

Skip the warm-up while checking the wiring.

```blocks
let airSensor = UNBdevMQ135.createAirSensor(UNBdevMQ135.Terminal.P2)
airSensor.setWarmUp(0)
airSensor.calibrateFreshAir()
basic.forever(function () {
    basic.showNumber(airSensor.pollution())
    basic.pause(1000)
})
```

## See also

**is airSensor warmed up?**, **zero in fresh air**

```package
unbdev-air-quality=github:UNB-ECE/pxt-unbdev-air-quality
```
