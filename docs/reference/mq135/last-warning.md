# Last problem

Find out what the last reading or calibration noticed.

```sig
UNBdevMQ135.createAirSensor(UNBdevMQ135.Terminal.P2).lastWarning()
```

## Returns

* **no problem** — the reading looks fine.
* **still warming up** — the sensor has not warmed up yet.
* **not zeroed yet** — **zero in fresh air** has not run yet.
* **reading maxed out** — the reading is 1020 or more: check the divider.
* **zero not saved** — the last calibration was ignored.

## Usage notes

At maximum is reported first, then warming up, then not calibrated.

## Example

```blocks
let airSensor = UNBdevMQ135.createAirSensor(UNBdevMQ135.Terminal.P2)
basic.forever(function () {
    airSensor.reading()
    if (airSensor.lastWarning() == UNBdevMQ135.Warning.Saturated) {
        basic.showString("DIVIDER")
    }
    basic.pause(1000)
})
```

## See also

**raw reading**, **zero in fresh air**

```package
unbdev-air-quality=github:UNB-ECE/pxt-unbdev-air-quality
```
