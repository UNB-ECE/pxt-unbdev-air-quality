# Calibrate in fresh air

Use the current reading as fresh air (0 % pollution).

```sig
UNBdevMQ135.createAirSensor(UNBdevMQ135.Terminal.P2).calibrateFreshAir()
```

## Usage notes

* The block **waits** until the sensor is warmed up (120 seconds after the
  board starts), then takes the reading. Show an icon first so you can see
  the program is waiting.
* Calibrate in normal room air, away from people breathing on the sensor.
* A reading below 10 (no power) or of 1020 or more (no divider) is refused:
  the previous calibration is kept and **last warning** is **calibration
  refused**.

## Example

```blocks
let airSensor = UNBdevMQ135.createAirSensor(UNBdevMQ135.Terminal.P2)
basic.showIcon(IconNames.SmallDiamond)
airSensor.calibrateFreshAir()
basic.showIcon(IconNames.Yes)
```

## See also

**pollution**, **is warmed up**, **set fresh-air reading**

```package
unbdev-air-quality=github:UNB-ECE/pxt-unbdev-air-quality
```
