# Is it warmed up?

Check whether the MQ135's heater has had time to warm up.

```sig
UNBdevAirQuality.createAirQualitySensor(UNBdevAirQuality.Terminal.P2).isWarmedUp()
```

## Returns

* **true** once the warm-up time (120 seconds by default) has passed since the
  board started, **false** before.

## Usage notes

Readings drift while the heater warms up. A brand-new sensor also drifts for
its first day or two of use; calibrate it again after that.

## Example

```blocks
let airQualitySensor = UNBdevAirQuality.createAirQualitySensor(UNBdevAirQuality.Terminal.P2)
basic.forever(function () {
    if (airQualitySensor.isWarmedUp()) {
        basic.showIcon(IconNames.Yes)
    } else {
        basic.showIcon(IconNames.SmallDiamond)
    }
    basic.pause(1000)
})
```

## See also

**zero in fresh air**, **set warm-up time**

```package
unbdev-air-quality=github:UNB-ECE/pxt-unbdev-air-quality
```
