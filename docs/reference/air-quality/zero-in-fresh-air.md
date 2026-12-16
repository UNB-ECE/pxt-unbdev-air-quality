# Zero in fresh air

Use the current reading as fresh air (0 % pollution).

```sig
UNBdevAirQuality.createAirQualitySensor(UNBdevAirQuality.Terminal.P2).zeroInFreshAir()
```

## Usage notes

* The block **waits** until the sensor is warmed up (120 seconds after the
  board starts), then takes the reading. Show an icon first so you can see
  the program is waiting.
* Calibrate in normal room air, away from people breathing on the sensor.
* A reading below 10 (no power) or of 1020 or more (no divider) is refused:
  the previous calibration is kept and **last problem** is **zero not saved**.

## Example

```blocks
let airQualitySensor = UNBdevAirQuality.createAirQualitySensor(UNBdevAirQuality.Terminal.P2)
basic.showIcon(IconNames.SmallDiamond)
airQualitySensor.zeroInFreshAir()
basic.showIcon(IconNames.Yes)
```

## See also

**pollution**, **is airQualitySensor warmed up?**, **set fresh-air reading**

```package
unbdev-air-quality=github:UNB-ECE/pxt-unbdev-air-quality
```
