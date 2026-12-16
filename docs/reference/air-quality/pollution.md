# Pollution

Read how much worse the air is than the fresh-air calibration.

```sig
UNBdevAirQuality.createAirQualitySensor(UNBdevAirQuality.Terminal.P2).pollution()
```

## Returns

* A whole number from **0** to **100**: 0 % at the fresh-air reading, 50 % at
  1.5 times it, 100 % at twice it or more.
* **0** before **zero in fresh air** (see **last problem**).

## Usage notes

```
pollution % = (reading - fresh-air reading) × 100 / fresh-air reading
```

clamped to 0 to 100. This is a relative measure, **not** ppm or an official
air quality index.

## Example

```blocks
let airQualitySensor = UNBdevAirQuality.createAirQualitySensor(UNBdevAirQuality.Terminal.P2)
basic.showIcon(IconNames.SmallDiamond)
airQualitySensor.zeroInFreshAir()
basic.forever(function () {
    led.plotBarGraph(airQualitySensor.pollution(), 100)
    basic.pause(500)
})
```

## See also

**zero in fresh air**, **does airQualitySensor sense pollution?**, **raw reading**

```package
unbdev-air-quality=github:UNB-ECE/pxt-unbdev-air-quality
```
