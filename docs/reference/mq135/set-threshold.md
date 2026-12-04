# Set pollution limit

Set the pollution percentage above which the air counts as polluted.

```sig
UNBdevMQ135.createAirSensor(UNBdevMQ135.Terminal.P2).setThreshold(50)
```

## Parameters

* **threshold**: a **pollution** percentage from 0 to 100. Default **50**.
  Values outside that range are ignored.

## Usage notes

A lower threshold reacts to small changes; a higher one waits for a big
change. Polluted air becomes clean again at 5 % below the threshold.

## Example

```blocks
let airSensor = UNBdevMQ135.createAirSensor(UNBdevMQ135.Terminal.P2)
basic.showIcon(IconNames.SmallDiamond)
airSensor.calibrateFreshAir()
airSensor.setThreshold(30)
airSensor.onAirState(UNBdevMQ135.AirState.Polluted, function () {
    basic.showIcon(IconNames.Skull)
})
```

## See also

**does airSensor sense pollution?**, **on airSensor sensing pollution / clean air**

```package
unbdev-air-quality=github:UNB-ECE/pxt-unbdev-air-quality
```
