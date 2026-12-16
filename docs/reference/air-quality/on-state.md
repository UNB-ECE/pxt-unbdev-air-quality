# On sensing pollution or clean air

Run code when the air becomes polluted or clean.

```sig
UNBdevAirQuality.createAirQualitySensor(UNBdevAirQuality.Terminal.P2).onAirState(UNBdevAirQuality.AirState.Polluted, function () {})
```

## Parameters

* **state**: **pollution** or **clean air**.
* **handler**: the code to run when the air changes to that state.

## Usage notes

* Put the create block (and **zero in fresh air**) in **on start**. This
  event is set up after **on start** finishes.
* The first **on airQualitySensor sensing …** block starts a background check every second.
* The event runs **once per change**, and only after the sensor is warmed up
  and calibrated.

## Example

```blocks
let airQualitySensor = UNBdevAirQuality.createAirQualitySensor(UNBdevAirQuality.Terminal.P2)
basic.showIcon(IconNames.SmallDiamond)
airQualitySensor.zeroInFreshAir()
airQualitySensor.onAirState(UNBdevAirQuality.AirState.Polluted, function () {
    music.playTone(Note.C5, music.beat(BeatFraction.Half))
    basic.showIcon(IconNames.Skull)
})
airQualitySensor.onAirState(UNBdevAirQuality.AirState.Clean, function () {
    basic.clearScreen()
})
```

## See also

**does airQualitySensor sense pollution?**, **count airQualitySensor as polluted above … %**

```package
unbdev-air-quality=github:UNB-ECE/pxt-unbdev-air-quality
```
