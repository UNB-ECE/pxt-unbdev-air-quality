# Does it sense pollution?

Check whether the pollution is above the threshold.

```sig
UNBdevAirQuality.createAirQualitySensor(UNBdevAirQuality.Terminal.P2).isPolluted()
```

## Returns

* **true** when the air is polluted, **false** when it is clean.

## Usage notes

* Clean air becomes **polluted** when the pollution goes **above** the
  threshold (50 % by default).
* Polluted air becomes **clean** only at **5 %** below the threshold.
* It stays **false** until the sensor is warmed up and calibrated.

## Example

```blocks
let airQualitySensor = UNBdevAirQuality.createAirQualitySensor(UNBdevAirQuality.Terminal.P2)
basic.showIcon(IconNames.SmallDiamond)
airQualitySensor.zeroInFreshAir()
basic.forever(function () {
    if (airQualitySensor.isPolluted()) {
        basic.showIcon(IconNames.Skull)
    } else {
        basic.showIcon(IconNames.Happy)
    }
    basic.pause(500)
})
```

## See also

**count airQualitySensor as polluted above … %**, **on airQualitySensor sensing pollution / clean air**

```package
unbdev-air-quality=github:UNB-ECE/pxt-unbdev-air-quality
```
