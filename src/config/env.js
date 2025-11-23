import dotenv from 'dotenv';

dotenv.config();

export const config = {
    mqtt: {
        brokerUrl: process.env.MQTT_BROKER_URL || 'mqtt://localhost:1883',
    },
    database: {
        uri: process.env.MONGODB_URI || 'mongodb://localhost:27017/smart-traffic-light',
    },
    server: {
        port: process.env.PORT || 3000,
    },
};
