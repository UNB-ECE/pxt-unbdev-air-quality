# Fresh-air reading

Read or set the raw reading used as fresh air.

```sig
UNBdevMQ135.createAirSensor(UNBdevMQ135.Terminal.P2).freshReading()
```

## Returns

* **fresh-air reading**: the raw reading used as 0 % pollution, or **0**
  before calibration.

## Usage notes

**set fresh-air reading to** sets it directly, for example to reuse a number
from an earlier calibration without waiting for warm-up. Values below 10 or
of 1020 and above are ignored.

## Example

```blocks
let airSensor = UNBdevMQ135.createAirSensor(UNBdevMQ135.Terminal.P2)
airSensor.setFreshReading(180)
basic.forever(function () {
    basic.showNumber(airSensor.pollution())
    basic.pause(1000)
})
```

## See also

**calibrate in fresh air**, **pollution**

```package
unbdev-air-quality=github:UNB-ECE/pxt-unbdev-air-quality
```
