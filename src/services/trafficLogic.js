import { Density } from "./density.js";
import logger from '../config/logger.js';

const BASE_GREEN = 3;
const K = 2;
const MIN_GREEN = 0;
const MAX_GREEN = 12;
const YELLOW_DURATION = 4;

export class TrafficLogic {
    constructor() {
        this.lanes = ['A', 'B', 'C'];
        this.currentLaneIndex = 0;
        this.density = new Density();
        this.currentSignal = 'RED';
        this.remainingTime = 0;
        this.intervalId = null;
        this.mode = 'AUTO';
    }

    changeMode(newMode) {
        this.mode = newMode;
        if (newMode === 'AUTO') {
            this.startCycle();
        } else {
            this.stopCycle();
        }
    }

    updateDistance(lane, distanceSensor1, distanceSensor2) {
        this.density.updateDistance(lane, distanceSensor1, distanceSensor2);
    }

    computeGreenTime(lane) {
        const densityData = this.density.getDensity();
        const estVehicle = densityData[lane];
        const greenTime = BASE_GREEN + K * estVehicle;
        return Math.max(MIN_GREEN, Math.min(MAX_GREEN, greenTime));
    }

    getCurrentLane() {
        return this.lanes[this.currentLaneIndex];
    }

    getDensity() {
        return this.density.getDensity();
    }

    getStatus() {
        const currentLane = this.getCurrentLane();
        const currentSignal = this.currentSignal;
        let lanes;
        if (currentLane === "A") {
            lanes = {
                A: {
                    signal: currentSignal,
                    remaining: this.remainingTime
                },
                B: {
                    signal: currentSignal === "YELLOW" ? "YELLOW" : "RED",
                    remaining: this.remainingTime
                },
                C: {
                    signal: "RED",
                    remaining: this.remainingTime
                }
            }
        } else if (currentLane === "B") {
            lanes = {
                A: {
                    signal: "RED",
                    remaining: this.remainingTime
                },
                B: {
                    signal: currentSignal,
                    remaining: this.remainingTime
                },
                C: {
                    signal: currentSignal === "YELLOW" ? "YELLOW" : "RED",
                    remaining: this.remainingTime
                }
            }
        } else if (currentLane === "C") {
            lanes = {
                A: {
                    signal: currentSignal === "YELLOW" ? "YELLOW" : "RED",
                    remaining: this.remainingTime
                },
                B: {
                    signal: "RED",
                    remaining: this.remainingTime
                },
                C: {
                    signal: currentSignal,
                    remaining: this.remainingTime
                }
            }
        }
        return {
            currentLane,
            lanes
        };
    }

    startCycle() {
        this.intervalId = setInterval(() => {
            if (this.remainingTime > 0) {
                logger.debug("Current signal status:", this.getStatus().signal);
                this.remainingTime--;
                return;
            }

            if (this.currentSignal === 'GREEN') {
                logger.info("Signal changing to YELLOW");
                this.currentSignal = 'YELLOW';
                this.remainingTime = YELLOW_DURATION;
            } else if (this.currentSignal === 'YELLOW') {
                this.currentSignal = 'RED';
                this.currentLaneIndex = (this.currentLaneIndex + 1) % this.lanes.length;

            } else {

                this.currentSignal = 'GREEN';
                this.remainingTime = this.computeGreenTime(this.getCurrentLane());
            }
        }, 1000);
    }

    getControlPayload() {
        if ((this.currentSignal === 'GREEN') && this.remainingTime === this.computeGreenTime(this.getCurrentLane())) {
            return {
                lane: this.getCurrentLane(),
                signal: "GREEN",
                duration: this.remainingTime,
            };
        }

        if ((this.currentSignal === 'YELLOW') && this.remainingTime === 4) {
            return {
                lane: this.getCurrentLane(),
                signal: "YELLOW",
                duration: this.remainingTime,
            };
        }
        return null;
    }

    stopCycle() {
        if (this.intervalId) {
            clearInterval(this.intervalId);
            this.intervalId = null;
        }
    }
}
