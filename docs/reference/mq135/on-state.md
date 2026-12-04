# On sensing pollution or clean air

Run code when the air becomes polluted or clean.

```sig
UNBdevMQ135.createAirSensor(UNBdevMQ135.Terminal.P2).onAirState(UNBdevMQ135.AirState.Polluted, function () {})
```

## Parameters

* **state**: **pollution** or **clean air**.
* **handler**: the code to run when the air changes to that state.

## Usage notes

* Put the create block (and **zero in fresh air**) in **on start**. This
  event is set up after **on start** finishes.
* The first **on airSensor sensing …** block starts a background check every second.
* The event runs **once per change**, and only after the sensor is warmed up
  and calibrated.

## Example

```blocks
let airSensor = UNBdevMQ135.createAirSensor(UNBdevMQ135.Terminal.P2)
basic.showIcon(IconNames.SmallDiamond)
airSensor.calibrateFreshAir()
airSensor.onAirState(UNBdevMQ135.AirState.Polluted, function () {
    music.playTone(Note.C5, music.beat(BeatFraction.Half))
    basic.showIcon(IconNames.Skull)
})
airSensor.onAirState(UNBdevMQ135.AirState.Clean, function () {
    basic.clearScreen()
})
```

## See also

**does airSensor sense pollution?**, **set airSensor pollution limit to … %**

```package
unbdev-air-quality=github:UNB-ECE/pxt-unbdev-air-quality
```
