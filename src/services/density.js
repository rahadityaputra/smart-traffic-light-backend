export class Density {
    constructor() {
        this.lanes = ['A', 'B', 'C'];
        this.distanceData = { A: {
            sensor1: 0, sensor2: 0
        }, B: {
            sensor1: 0, sensor2: 0
        }, C: {
            sensor1: 0, sensor2: 0
        } };
    }

    updateDistance(lane, distanceSensor1, distanceSensor2) {
        this.distanceData[lane] = {
            sensor1: distanceSensor1,
            sensor2: distanceSensor2
        };
    }

    getDensity() {
        const density = {};
        for (const lane of this.lanes) {
            const {sensor1, sensor2} = this.distanceData[lane];
            let estVehicle = 0;
            if (sensor1 < 10) {
                estVehicle++;
            } 
            if (sensor2 < 10) {
                estVehicle++;
            }
            density[lane] = estVehicle;
        }
        return density;
    }
}