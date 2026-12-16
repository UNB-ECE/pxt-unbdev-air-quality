/**
 * MQ135 air quality sensor module on UNBdev.board.
 *
 * The MQ135 has a small heater and a sensing layer whose resistance falls
 * when the air contains gases such as ammonia, alcohol, benzene, smoke or
 * CO2. On the common 4-pin module (VCC, GND, DO, AO) that makes the analog
 * output AO rise as the air gets worse.
 *
 * The heater needs 5 V (about 150 mA), so the module is powered from a servo
 * header's +5V and GND pins. At 5V, AO can approach 5 V, so it reaches the
 * micro:bit pin through a 10k/20k voltage divider. DO is a 5 V digital output
 * and must not be connected.
 *
 * Without lab calibration the MQ135 cannot give reliable ppm values, and the
 * module's load resistor varies between boards. This extension therefore
 * reports pollution relative to a fresh-air calibration: 0 % in fresh air,
 * 100 % when the reading has doubled.
 *
 * Physical behavior remains pending verification; see docs/mq135.md.
 */
//% color=#546E7A icon="" block="UNBdev.board Air Quality"
//% weight=330
//% groups='["Read", "Events", "Setup", "Check"]'
namespace UNBdevAirQuality {
    /** UNBdev.board pins that can read an analog voltage. */
    export enum Terminal {
        //% block="P2"
        P2 = 2,
        //% block="P1"
        P1 = 1,
        //% block="P0"
        P0 = 0
    }

    /** Whether the air is reported as polluted or clean. */
    export enum AirState {
        //% block="pollution"
        Polluted = 1,
        //% block="clean air"
        Clean = 0
    }

    /** Something noticed by the last reading or calibration. */
    export enum Problem {
        //% block="no problem"
        //% blockIdentity=UNBdevAirQuality.problem
        None = 0,
        //% block="still warming up"
        //% blockIdentity=UNBdevAirQuality.problem
        WarmingUp = 1,
        //% block="not zeroed yet"
        //% blockIdentity=UNBdevAirQuality.problem
        NotZeroed = 2,
        //% block="reading maxed out"
        //% blockIdentity=UNBdevAirQuality.problem
        MaxedOut = 3,
        //% block="zero not saved"
        //% blockIdentity=UNBdevAirQuality.problem
        ZeroNotSaved = 4
    }

    /**
     * A problem, to compare with last problem.
     * @param value the problem, eg: UNBdevAirQuality.Problem.None
     */
    //% blockId=unbdev_air_quality_problem
    //% block="$value"
    //% shim=TD_ID
    //% group="Check"
    //% weight=27
    //% help=github:unbdev-air-quality/docs/reference/air-quality/problem
    export function problem(value: Problem): Problem {
        return value
    }

    /** The heater needs about this long after power-on before readings settle. */
    export const DEFAULT_WARM_UP_S = 120
    /** Above this pollution percentage the air counts as polluted. */
    export const DEFAULT_THRESHOLD = 50
    /** Polluted air must fall this many percent below the threshold to count as clean. */
    export const HYSTERESIS = 5
    /** A fresh-air calibration below this reading is refused (sensor not powered). */
    export const MIN_FRESH_READING = 10
    /** At or above this the input is pinned at the top of its range. */
    export const SATURATED_READING = 1020
    /** Divider ratio for the recommended 10k/20k divider. */
    export const DEFAULT_DIVIDER_RATIO = 1.5
    /** The micro:bit analog reference, in millivolts. */
    export const SUPPLY_MV = 3300

    const MAX_READING = 1023
    const MAX_DIVIDER_RATIO = 10
    const MAX_WARM_UP_S = 600
    const SAMPLES = 10
    const SAMPLE_GAP_MS = 2
    const POLL_INTERVAL_MS = 1000

    /** Map a terminal to the micro:bit analog pin. */
    //% blockHidden=true
    export function pinFor(terminal: Terminal): AnalogPin {
        if (terminal == Terminal.P0) return AnalogPin.P0
        if (terminal == Terminal.P1) return AnalogPin.P1
        return AnalogPin.P2
    }

    /**
     * Pollution in percent: how far the reading has risen above the
     * fresh-air reading. 0 % at the fresh-air reading, 100 % when the reading
     * is double it, clamped to 0 to 100.
     */
    //% blockHidden=true
    export function pollutionFromReading(reading: number, freshAirReading: number): number {
        if (freshAirReading <= 0) return 0
        const percent = Math.round((reading - freshAirReading) * 100 / freshAirReading)
        return Math.constrain(percent, 0, 100)
    }

    /**
     * The polluted state after a new pollution percentage. Clean air becomes
     * polluted above the threshold; polluted air becomes clean only at or
     * below threshold - HYSTERESIS (or at 0 % for a threshold below
     * HYSTERESIS, so it can always become clean again).
     */
    //% blockHidden=true
    export function nextPollutedState(wasPolluted: boolean, pollution: number, threshold: number): boolean {
        if (wasPolluted) return pollution > Math.max(threshold - HYSTERESIS, 0)
        return pollution > threshold
    }

    /** True once `warmUpS` seconds have passed since the board started. */
    //% blockHidden=true
    export function warmedUp(runningTimeMs: number, warmUpS: number): boolean {
        return runningTimeMs >= warmUpS * 1000
    }

    /** Convert a raw reading to millivolts at the sensor, scaled by the divider. */
    //% blockHidden=true
    export function toMillivolts(reading: number, dividerRatio: number): number {
        return Math.round(reading * SUPPLY_MV * dividerRatio / MAX_READING)
    }

    /** The problem for a reading. At maximum comes first. */
    //% blockHidden=true
    export function problemFor(reading: number, isWarm: boolean, calibrated: boolean): Problem {
        if (reading >= SATURATED_READING) return Problem.MaxedOut
        if (!isWarm) return Problem.WarmingUp
        if (!calibrated) return Problem.NotZeroed
        return Problem.None
    }

    /**
     * One MQ135 module on a selected UNBdev.board pin.
     *
     * Create it with `createAirQualitySensor`. The fresh-air calibration, threshold
     * and problem belong to this instance.
     */
    export class AirQualitySensor {
        private pin: AnalogPin
        private fresh = 0
        private threshold = DEFAULT_THRESHOLD
        private dividerRatio = DEFAULT_DIVIDER_RATIO
        private warmUpS = DEFAULT_WARM_UP_S
        private problem = Problem.None
        private polluted = false
        private polling = false
        private onPollutedHandler: () => void = null
        private onCleanHandler: () => void = null

        constructor(terminal: Terminal) {
            this.pin = pinFor(terminal)
        }

        /** Read the pollution: 0 % in fresh air, 100 % when the reading has doubled. */
        //% blockId=unbdev_air_quality_pollution
        //% block="$this pollution (\\%)"
        //% this.shadow=variables_get this.defl=airQualitySensor
        //% group="Read"
        //% weight=95
        //% help=github:unbdev-air-quality/docs/reference/air-quality/pollution
        pollution(): number {
            const reading = this.reading()
            if (this.fresh <= 0) return 0
            return pollutionFromReading(reading, this.fresh)
        }

        /** Read the raw sensor value, 0 to 1023. Worse air reads higher. */
        //% blockId=unbdev_air_quality_reading
        //% block="$this raw reading"
        //% this.shadow=variables_get this.defl=airQualitySensor
        //% group="Read"
        //% weight=90
        //% help=github:unbdev-air-quality/docs/reference/air-quality/reading
        reading(): number {
            let total = 0
            for (let i = 0; i < SAMPLES; i++) {
                if (i > 0) basic.pause(SAMPLE_GAP_MS)
                total += pins.analogReadPin(this.pin)
            }
            const value = Math.idiv(total, SAMPLES)
            const isWarm = this.isWarmedUp()
            this.problem = problemFor(value, isWarm, this.fresh > 0)
            if (isWarm && this.fresh > 0) {
                this.updateState(pollutionFromReading(value, this.fresh))
            }
            return value
        }

        /** Check whether the pollution is above the threshold. */
        //% blockId=unbdev_air_quality_is_polluted
        //% block="does $this sense pollution?"
        //% this.shadow=variables_get this.defl=airQualitySensor
        //% group="Read"
        //% weight=85
        //% help=github:unbdev-air-quality/docs/reference/air-quality/is-polluted
        isPolluted(): boolean {
            this.reading()
            return this.polluted
        }

        /** Check whether the heater has had time to warm up since the board started. */
        //% blockId=unbdev_air_quality_warmed_up
        //% block="is $this warmed up?"
        //% this.shadow=variables_get this.defl=airQualitySensor
        //% group="Read"
        //% weight=80
        //% help=github:unbdev-air-quality/docs/reference/air-quality/warmed-up
        isWarmedUp(): boolean {
            return warmedUp(input.runningTime(), this.warmUpS)
        }

        /** Run code when the air becomes polluted or clean. */
        // afterOnStart: MakeCode otherwise emits event blocks before "on
        // start", so the handler would be registered on a sensor variable
        // that is still null.
        //% blockId=unbdev_air_quality_on_state
        //% block="on $this sensing $state"
        //% this.shadow=variables_get this.defl=airQualitySensor
        //% afterOnStart=true
        //% group="Events"
        //% weight=70
        //% help=github:unbdev-air-quality/docs/reference/air-quality/on-state
        onAirState(state: AirState, handler: () => void): void {
            if (state == AirState.Polluted) {
                this.onPollutedHandler = handler
            } else {
                this.onCleanHandler = handler
            }
            this.startPolling()
        }

        /**
         * Use the current reading as fresh air (0 % pollution). Waits until
         * the sensor has warmed up first.
         */
        //% blockId=unbdev_air_quality_zero_in_fresh_air
        //% block="zero $this in fresh air"
        //% this.shadow=variables_get this.defl=airQualitySensor
        //% group="Setup"
        //% weight=50
        //% help=github:unbdev-air-quality/docs/reference/air-quality/zero-in-fresh-air
        zeroInFreshAir(): void {
            while (!this.isWarmedUp()) basic.pause(500)
            const value = this.reading()
            if (value < MIN_FRESH_READING || value >= SATURATED_READING) {
                this.problem = Problem.ZeroNotSaved
                return
            }
            this.fresh = value
            this.problem = Problem.None
        }

        /** Set the pollution percentage above which the air counts as polluted. */
        //% blockId=unbdev_air_quality_set_threshold
        //% block="count $this as polluted above $threshold \\%"
        //% this.shadow=variables_get this.defl=airQualitySensor
        //% threshold.min=0 threshold.max=100 threshold.defl=50
        //% group="Setup"
        //% weight=45
        //% help=github:unbdev-air-quality/docs/reference/air-quality/set-threshold
        setThreshold(threshold: number): void {
            if (threshold < 0 || threshold > 100) return
            this.threshold = threshold
        }

        /** Read the module's output voltage in millivolts, scaled by the divider ratio. */
        //% blockId=unbdev_air_quality_voltage
        //% block="$this voltage (mV)"
        //% this.shadow=variables_get this.defl=airQualitySensor
        //% advanced=true
        //% weight=30
        //% help=github:unbdev-air-quality/docs/reference/air-quality/voltage
        voltage(): number {
            return toMillivolts(this.reading(), this.dividerRatio)
        }

        /** The problem from the last reading or calibration. */
        //% blockId=unbdev_air_quality_last_problem
        //% block="$this last problem"
        //% this.shadow=variables_get this.defl=airQualitySensor
        //% group="Check"
        //% weight=28
        //% help=github:unbdev-air-quality/docs/reference/air-quality/last-problem
        lastProblem(): Problem {
            return this.problem
        }

        /** The raw reading used as fresh air, or 0 before calibration. */
        //% blockId=unbdev_air_quality_fresh_air_reading
        //% block="$this fresh-air reading"
        //% this.shadow=variables_get this.defl=airQualitySensor
        //% advanced=true
        //% weight=26
        //% help=github:unbdev-air-quality/docs/reference/air-quality/fresh-air-reading
        freshAirReading(): number {
            return this.fresh
        }

        /** Set the fresh-air reading directly, for a known calibration. */
        //% blockId=unbdev_air_quality_set_fresh_air_reading
        //% block="set $this fresh-air reading to $value"
        //% this.shadow=variables_get this.defl=airQualitySensor
        //% value.min=10 value.max=1019 value.defl=200
        //% advanced=true
        //% weight=24
        //% help=github:unbdev-air-quality/docs/reference/air-quality/fresh-air-reading
        setFreshAirReading(value: number): void {
            if (value < MIN_FRESH_READING || value >= SATURATED_READING) return
            this.fresh = value
        }

        /** Set the voltage divider ratio on the signal wire; 1 means none. */
        //% blockId=unbdev_air_quality_set_divider
        //% block="set $this divider ratio to $ratio"
        //% this.shadow=variables_get this.defl=airQualitySensor
        //% ratio.min=1 ratio.max=10 ratio.defl=1.5
        //% advanced=true
        //% weight=22
        //% help=github:unbdev-air-quality/docs/reference/air-quality/set-divider-ratio
        setDividerRatio(ratio: number): void {
            if (ratio < 1 || ratio > MAX_DIVIDER_RATIO) return
            this.dividerRatio = ratio
        }

        /** Set how long the heater needs after power-on, in seconds. */
        //% blockId=unbdev_air_quality_set_warm_up
        //% block="set $this warm-up time to $seconds seconds"
        //% this.shadow=variables_get this.defl=airQualitySensor
        //% seconds.min=0 seconds.max=600 seconds.defl=120
        //% advanced=true
        //% weight=20
        //% help=github:unbdev-air-quality/docs/reference/air-quality/set-warm-up
        setWarmUp(seconds: number): void {
            if (seconds < 0 || seconds > MAX_WARM_UP_S) return
            this.warmUpS = seconds
        }

        // Every warmed-up, calibrated reading goes through here, so the events
        // fire whether the change was seen by the background poll or by a
        // block in the program.
        private updateState(pollution: number): void {
            const nowPolluted = nextPollutedState(this.polluted, pollution, this.threshold)
            if (nowPolluted == this.polluted) return
            this.polluted = nowPolluted
            const handler = nowPolluted ? this.onPollutedHandler : this.onCleanHandler
            if (handler) control.inBackground(handler)
        }

        private startPolling(): void {
            if (this.polling) return
            this.polling = true
            const sensor = this
            control.inBackground(function () {
                while (true) {
                    sensor.reading()
                    basic.pause(POLL_INTERVAL_MS)
                }
            })
        }
    }

    /** Create an MQ135 air quality sensor on a UNBdev.board pin. */
    //% blockId=unbdev_air_quality_create
    //% block="UNBdev.board MQ135 air quality sensor on $terminal"
    //% terminal.defl=UNBdevAirQuality.Terminal.P2
    //% blockSetVariable="airQualitySensor"
    //% group="Read"
    //% weight=100
    //% help=github:unbdev-air-quality/docs/reference/air-quality/create
    export function createAirQualitySensor(terminal: Terminal): AirQualitySensor {
        return new AirQualitySensor(terminal)
    }
}
