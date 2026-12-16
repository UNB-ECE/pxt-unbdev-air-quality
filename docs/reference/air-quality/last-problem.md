# Last problem

Find out what the last reading or calibration noticed.

```sig
UNBdevAirQuality.createAirQualitySensor(UNBdevAirQuality.Terminal.P2).lastProblem()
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
let airQualitySensor = UNBdevAirQuality.createAirQualitySensor(UNBdevAirQuality.Terminal.P2)
basic.forever(function () {
    serial.writeValue("raw", airQualitySensor.reading())
    if (airQualitySensor.lastProblem() == UNBdevAirQuality.Problem.MaxedOut) {
        basic.showString("DIVIDER")
    }
    basic.pause(1000)
})
```

## See also

**problem**, **raw reading**, **zero in fresh air**

```package
unbdev-air-quality=github:UNB-ECE/pxt-unbdev-air-quality
```
