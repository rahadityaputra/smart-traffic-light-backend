import { MqttClient } from "mqtt";


const controlPublish = (lane, signal) => {
    const options = { qos: 1, retain: true };
    const controlPayload = {
        lane: lane,
        signal: signal.toUpperCase(),
    }
    return new Promise((resolve, reject) => {
        MqttClient.publish('traffic/controls', JSON.stringify(controlPayload), options, (error) => {
            if (error) {
                return reject(error);
            }
            resolve();
        });
    });
}


export { controlPublish };


