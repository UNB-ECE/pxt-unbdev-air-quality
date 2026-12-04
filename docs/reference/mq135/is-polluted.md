# Does it sense pollution?

Check whether the pollution is above the threshold.

```sig
UNBdevMQ135.createAirSensor(UNBdevMQ135.Terminal.P2).isPolluted()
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
let airSensor = UNBdevMQ135.createAirSensor(UNBdevMQ135.Terminal.P2)
basic.showIcon(IconNames.SmallDiamond)
airSensor.calibrateFreshAir()
basic.forever(function () {
    if (airSensor.isPolluted()) {
        basic.showIcon(IconNames.Skull)
    } else {
        basic.showIcon(IconNames.Happy)
    }
    basic.pause(500)
})
```

## See also

**set airSensor pollution limit to … %**, **on airSensor sensing pollution / clean air**

```package
unbdev-air-quality=github:UNB-ECE/pxt-unbdev-air-quality
```
