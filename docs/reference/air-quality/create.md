# Create an air quality sensor

Create an MQ135 air quality sensor on a UNBdev.board pin.

```sig
UNBdevAirQuality.createAirQualitySensor(UNBdevAirQuality.Terminal.P2)
```

The block makes a variable called **airQualitySensor** that holds the sensor. All
the other MQ135 blocks use that variable. Put it in **on start**.

## Parameters

* **terminal**: the pin the divider's middle point is connected to: **P2**
  (the default), **P1**, or **P0**.

## Returns

* An MQ135 air sensor, not yet calibrated.

## Wiring

| Module pin | Connects to |
|---|---|
| **VCC** | **+5V** (middle pin) of a servo header |
| **GND** | **GND** pin of the same servo header |
| **AO** | **10 kΩ** to the **P2** terminal, and **20 kΩ** from **P2** to **GND** |
| **DO** | not connected |

* The heater needs 5V from the **power adapter**; plug it in and switch on.
* Never connect **AO** or **DO** straight to a pin: they can reach 5 V.

## Example

```blocks
let airQualitySensor = UNBdevAirQuality.createAirQualitySensor(UNBdevAirQuality.Terminal.P2)
basic.showIcon(IconNames.SmallDiamond)
airQualitySensor.zeroInFreshAir()
basic.forever(function () {
    basic.showNumber(airQualitySensor.pollution())
    basic.pause(1000)
})
```

## See also

**pollution**, **zero in fresh air**, **is airQualitySensor warmed up?**

```package
unbdev-air-quality=github:UNB-ECE/pxt-unbdev-air-quality
```
