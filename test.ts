// Compile-time and pure tests for the MQ135 extension. Reading the sensor
// requires the physical module, so only the pin routing, pollution
// conversion, polluted/clean decision, warm-up, millivolts and problems are
// covered here. `pxt test` compiles this file but does not execute it;
// `node scripts/run-asserts.cjs` runs the assertions (CI does both).

control.assert(UNBdevAirQuality.pinFor(UNBdevAirQuality.Terminal.P0) == AnalogPin.P0, "MQ135 P0 route")
control.assert(UNBdevAirQuality.pinFor(UNBdevAirQuality.Terminal.P1) == AnalogPin.P1, "MQ135 P1 route")
control.assert(UNBdevAirQuality.pinFor(UNBdevAirQuality.Terminal.P2) == AnalogPin.P2, "MQ135 P2 route")

// Pollution: 0 % at the fresh-air reading, 100 % at double, clamped.
control.assert(UNBdevAirQuality.pollutionFromReading(200, 200) == 0, "MQ135 fresh is 0 %")
control.assert(UNBdevAirQuality.pollutionFromReading(300, 200) == 50, "MQ135 1.5x is 50 %")
control.assert(UNBdevAirQuality.pollutionFromReading(400, 200) == 100, "MQ135 double is 100 %")
control.assert(UNBdevAirQuality.pollutionFromReading(900, 200) == 100, "MQ135 above double clamps")
control.assert(UNBdevAirQuality.pollutionFromReading(150, 200) == 0, "MQ135 cleaner than fresh clamps")
control.assert(UNBdevAirQuality.pollutionFromReading(201, 200) == 1, "MQ135 rounds up")
control.assert(UNBdevAirQuality.pollutionFromReading(500, 0) == 0, "MQ135 uncalibrated is 0")

// Polluted/clean: polluted above the threshold, clean at threshold - HYSTERESIS.
const T = UNBdevAirQuality.DEFAULT_THRESHOLD
const H = UNBdevAirQuality.HYSTERESIS
control.assert(!UNBdevAirQuality.nextPollutedState(false, T, T), "MQ135 at threshold stays clean")
control.assert(UNBdevAirQuality.nextPollutedState(false, T + 1, T), "MQ135 above threshold polluted")
control.assert(UNBdevAirQuality.nextPollutedState(true, T - H + 1, T), "MQ135 inside band stays polluted")
control.assert(!UNBdevAirQuality.nextPollutedState(true, T - H, T), "MQ135 at band edge clean")
// A threshold below the band must still let polluted air become clean.
control.assert(UNBdevAirQuality.nextPollutedState(true, 1, 3), "MQ135 threshold 3 stays polluted at 1")
control.assert(!UNBdevAirQuality.nextPollutedState(true, 0, 3), "MQ135 threshold 3 clean at 0")
control.assert(!UNBdevAirQuality.nextPollutedState(false, 100, 100), "MQ135 threshold 100 never polluted")

// A noisy signal around the threshold changes state only twice.
const noisy = [40, 52, 49, 51, 47, 53, 46, 45, 48, 50]
let polluted = false
let changes = 0
for (const p of noisy) {
    const next = UNBdevAirQuality.nextPollutedState(polluted, p, T)
    if (next != polluted) changes++
    polluted = next
}
control.assert(changes == 2, "MQ135 noisy signal changes twice")
control.assert(!polluted, "MQ135 noisy signal ends clean")

// Warm-up.
control.assert(!UNBdevAirQuality.warmedUp(119999, 120), "MQ135 not warm before 120 s")
control.assert(UNBdevAirQuality.warmedUp(120000, 120), "MQ135 warm at 120 s")
control.assert(UNBdevAirQuality.warmedUp(0, 0), "MQ135 zero warm-up")

// Millivolts with and without the divider.
control.assert(UNBdevAirQuality.toMillivolts(1023, 1) == 3300, "MQ135 full scale mV")
control.assert(UNBdevAirQuality.toMillivolts(1023, 1.5) == 4950, "MQ135 divider full scale mV")
control.assert(UNBdevAirQuality.toMillivolts(310, 1.5) == 1500, "MQ135 divider mid mV")

// Problems: at maximum first, then warming up, then not calibrated.
control.assert(UNBdevAirQuality.problemFor(300, true, true) == UNBdevAirQuality.Problem.None, "MQ135 no problem")
control.assert(UNBdevAirQuality.problemFor(1020, false, false) == UNBdevAirQuality.Problem.MaxedOut, "MQ135 at maximum first")
control.assert(UNBdevAirQuality.problemFor(300, false, true) == UNBdevAirQuality.Problem.WarmingUp, "MQ135 warming up")
control.assert(UNBdevAirQuality.problemFor(300, true, false) == UNBdevAirQuality.Problem.NotZeroed, "MQ135 not calibrated")

// Compile the public API without performing hardware I/O.
if (false) {
    const airQualitySensor = UNBdevAirQuality.createAirQualitySensor(UNBdevAirQuality.Terminal.P2)
    airQualitySensor.setWarmUp(120)
    airQualitySensor.setDividerRatio(1.5)
    airQualitySensor.zeroInFreshAir()
    airQualitySensor.setFreshAirReading(200)
    airQualitySensor.setThreshold(50)
    airQualitySensor.onAirState(UNBdevAirQuality.AirState.Polluted, function () {
        music.playTone(Note.C5, music.beat(BeatFraction.Quarter))
    })
    airQualitySensor.onAirState(UNBdevAirQuality.AirState.Clean, function () {
        basic.clearScreen()
    })
    const total = airQualitySensor.pollution() + airQualitySensor.reading() + airQualitySensor.voltage() + airQualitySensor.freshAirReading()
    if (airQualitySensor.isPolluted() && airQualitySensor.isWarmedUp()
        && airQualitySensor.lastProblem() == UNBdevAirQuality.Problem.None) basic.showNumber(total)
}
