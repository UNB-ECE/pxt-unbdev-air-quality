# Count as polluted above

Set the pollution percentage above which the air counts as polluted.

```sig
UNBdevAirQuality.createAirQualitySensor(UNBdevAirQuality.Terminal.P2).setThreshold(50)
```

## Parameters

* **threshold**: a **pollution** percentage from 0 to 100. Default **50**.
  Values outside that range are ignored.

## Usage notes

A lower threshold reacts to small changes; a higher one waits for a big
change. Polluted air becomes clean again at 5 % below the threshold.

## Example

```blocks
let airQualitySensor = UNBdevAirQuality.createAirQualitySensor(UNBdevAirQuality.Terminal.P2)
basic.showIcon(IconNames.SmallDiamond)
airQualitySensor.zeroInFreshAir()
airQualitySensor.setThreshold(30)
airQualitySensor.onAirState(UNBdevAirQuality.AirState.Polluted, function () {
    basic.showIcon(IconNames.Skull)
})
```

## See also

**does airQualitySensor sense pollution?**, **on airQualitySensor sensing pollution / clean air**

```package
unbdev-air-quality=github:UNB-ECE/pxt-unbdev-air-quality
```
