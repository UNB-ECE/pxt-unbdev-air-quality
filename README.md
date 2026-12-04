# pxt-unbdev-air-quality

Independently importable Microsoft MakeCode extension for the MQ135 air
quality sensor module on UNBdev.board. The module is powered from a servo
header's +5V and its **AO** output reaches the **P2** (default), **P1**, or
**P0** pin through a 10k/20k voltage divider.

This is a sensor extension, separate from the base
[`pxt-unbdev-board`](https://github.com/UNB-ECE/pxt-unbdev-board) extension.
Like the other UNBdev.board sensor extensions it depends on the board
package, so importing it also installs that package and the project is
micro:bit V2 only. The sensor itself is read with the micro:bit's own analog
input, not the routed controller transport.

The extension reports **pollution relative to a fresh-air calibration** (0 %
fresh, 100 % when the reading has doubled). It does not claim ppm values or an
official air quality index.

## Import

Add `https://github.com/UNB-ECE/pxt-unbdev-air-quality` in the MakeCode Extensions
dialog. The package declares:

```json
"unbdev-board": "github:unb-ece/pxt-unbdev-board#v0.3.0"
```

## Blocks

After import, the **UNBdev.board MQ135 Air** category provides:

* **UNBdev.board MQ135 air quality sensor on P2/P1/P0** — create an instance and a
  variable called **airSensor**.
* **pollution (%)**, **raw reading**, **does airSensor sense pollution?**, **is airSensor warmed up?**.
* **on airSensor sensing pollution / clean air** — run code when the air changes state.
* **zero in fresh air** (waits for the 120-second warm-up) and **set airSensor pollution limit to … %**.
* Advanced: **voltage (mV)**, **last problem**, **fresh-air reading**,
  **set fresh-air reading**, **set divider ratio**, **set warm-up
  time**.

A typical program:

```blocks
let airSensor = UNBdevMQ135.createAirSensor(UNBdevMQ135.Terminal.P2)
basic.showIcon(IconNames.SmallDiamond)
airSensor.calibrateFreshAir()
basic.forever(function () {
    led.plotBarGraph(airSensor.pollution(), 100)
    basic.pause(500)
})
```

```package
unbdev-air-quality=github:UNB-ECE/pxt-unbdev-air-quality
```

## Hardware

* An MQ135 module (**VCC**, **GND**, **DO**, **AO**)
* **VCC** and **GND** to a servo header's **+5V** and **GND** pins (the heater
  needs 5V, about 150 mA, from the power adapter)
* **AO** through **10 kΩ** to the **P2** terminal, **20 kΩ** from **P2** to
  **GND**
* **DO** not connected: it is a 5 V output

See [the MQ135 guide](docs/mq135.md) for wiring, warm-up, calibration,
warnings, an example, troubleshooting, and the physical verification list.

## Development

```sh
npm install
npx pxt target microbit
npx pxt install
npx pxt test             # build and compile test.ts
npm run asserts          # run the test.ts assertions in Node
```

## Verification status

The extension and its routing, pollution, polluted/clean, warm-up, millivolt
and warning tests compile with `pxt test`. That only type-checks `test.ts`, so
`npm run asserts` (also run in CI) executes its assertions in Node. Physical
behavior remains pending:

* the fresh-air reading with the divider, and the module's load resistor;
* the reading over the first 10 minutes after power-on;
* the response to hand sanitizer and the recovery after it;
* the 5V current draw with the heater on.

Treat the examples as API documentation, not a hardware validation claim.

## License

MIT
