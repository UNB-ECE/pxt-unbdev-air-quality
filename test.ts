// Compile-time and pure tests for the MQ135 extension. Reading the sensor
// requires the physical module, so only the pin routing, pollution
// conversion, polluted/clean decision, warm-up, millivolts and warnings are
// covered here. `pxt test` compiles this file but does not execute it;
// `node scripts/run-asserts.cjs` runs the assertions (CI does both).

control.assert(UNBdevMQ135.pinFor(UNBdevMQ135.Terminal.P0) == AnalogPin.P0, "MQ135 P0 route")
control.assert(UNBdevMQ135.pinFor(UNBdevMQ135.Terminal.P1) == AnalogPin.P1, "MQ135 P1 route")
control.assert(UNBdevMQ135.pinFor(UNBdevMQ135.Terminal.P2) == AnalogPin.P2, "MQ135 P2 route")

// Pollution: 0 % at the fresh reading, 100 % at double, clamped.
control.assert(UNBdevMQ135.pollutionFromReading(200, 200) == 0, "MQ135 fresh is 0 %")
control.assert(UNBdevMQ135.pollutionFromReading(300, 200) == 50, "MQ135 1.5x is 50 %")
control.assert(UNBdevMQ135.pollutionFromReading(400, 200) == 100, "MQ135 double is 100 %")
control.assert(UNBdevMQ135.pollutionFromReading(900, 200) == 100, "MQ135 above double clamps")
control.assert(UNBdevMQ135.pollutionFromReading(150, 200) == 0, "MQ135 cleaner than fresh clamps")
control.assert(UNBdevMQ135.pollutionFromReading(201, 200) == 1, "MQ135 rounds up")
control.assert(UNBdevMQ135.pollutionFromReading(500, 0) == 0, "MQ135 uncalibrated is 0")

// Polluted/clean: polluted above the threshold, clean at threshold - HYSTERESIS.
const T = UNBdevMQ135.DEFAULT_THRESHOLD
const H = UNBdevMQ135.HYSTERESIS
control.assert(!UNBdevMQ135.nextPollutedState(false, T, T), "MQ135 at threshold stays clean")
control.assert(UNBdevMQ135.nextPollutedState(false, T + 1, T), "MQ135 above threshold polluted")
control.assert(UNBdevMQ135.nextPollutedState(true, T - H + 1, T), "MQ135 inside band stays polluted")
control.assert(!UNBdevMQ135.nextPollutedState(true, T - H, T), "MQ135 at band edge clean")
// A threshold below the band must still let polluted air become clean.
control.assert(UNBdevMQ135.nextPollutedState(true, 1, 3), "MQ135 threshold 3 stays polluted at 1")
control.assert(!UNBdevMQ135.nextPollutedState(true, 0, 3), "MQ135 threshold 3 clean at 0")
control.assert(!UNBdevMQ135.nextPollutedState(false, 100, 100), "MQ135 threshold 100 never polluted")

// A noisy signal around the threshold changes state only twice.
const noisy = [40, 52, 49, 51, 47, 53, 46, 45, 48, 50]
let polluted = false
let changes = 0
for (const p of noisy) {
    const next = UNBdevMQ135.nextPollutedState(polluted, p, T)
    if (next != polluted) changes++
    polluted = next
}
control.assert(changes == 2, "MQ135 noisy signal changes twice")
control.assert(!polluted, "MQ135 noisy signal ends clean")

// Warm-up.
control.assert(!UNBdevMQ135.warmedUp(119999, 120), "MQ135 not warm before 120 s")
control.assert(UNBdevMQ135.warmedUp(120000, 120), "MQ135 warm at 120 s")
control.assert(UNBdevMQ135.warmedUp(0, 0), "MQ135 zero warm-up")

// Millivolts with and without the divider.
control.assert(UNBdevMQ135.toMillivolts(1023, 1) == 3300, "MQ135 full scale mV")
control.assert(UNBdevMQ135.toMillivolts(1023, 1.5) == 4950, "MQ135 divider full scale mV")
control.assert(UNBdevMQ135.toMillivolts(310, 1.5) == 1500, "MQ135 divider mid mV")

// Warnings: at maximum first, then warming up, then not calibrated.
control.assert(UNBdevMQ135.warningFor(300, true, true) == UNBdevMQ135.Warning.None, "MQ135 no warning")
control.assert(UNBdevMQ135.warningFor(1020, false, false) == UNBdevMQ135.Warning.Saturated, "MQ135 at maximum first")
control.assert(UNBdevMQ135.warningFor(300, false, true) == UNBdevMQ135.Warning.WarmingUp, "MQ135 warming up")
control.assert(UNBdevMQ135.warningFor(300, true, false) == UNBdevMQ135.Warning.NotCalibrated, "MQ135 not calibrated")

// Compile the public API without performing hardware I/O.
if (false) {
    const airSensor = UNBdevMQ135.createAirSensor(UNBdevMQ135.Terminal.P2)
    airSensor.setWarmUp(120)
    airSensor.setDividerRatio(1.5)
    airSensor.calibrateFreshAir()
    airSensor.setFreshReading(200)
    airSensor.setThreshold(50)
    airSensor.onAirState(UNBdevMQ135.AirState.Polluted, function () {
        music.playTone(Note.C5, music.beat(BeatFraction.Quarter))
    })
    airSensor.onAirState(UNBdevMQ135.AirState.Clean, function () {
        basic.clearScreen()
    })
    const total = airSensor.pollution() + airSensor.reading() + airSensor.voltage() + airSensor.freshReading()
    if (airSensor.isPolluted() && airSensor.isWarmedUp()
        && airSensor.lastWarning() == UNBdevMQ135.Warning.None) basic.showNumber(total)
}
