import mqtt from 'mqtt';
import { config } from './env.js';
import logger from './logger.js';

const client = mqtt.connect(config.mqtt.brokerUrl);

client.on('connect', () => {
    logger.info('Connected to MQTT broker');
});

client.on('error', (error) => {
    logger.error('MQTT connection error:', error);
});

export default client;
