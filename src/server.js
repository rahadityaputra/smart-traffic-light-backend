import express from 'express';
import http from 'http';
import { connectDatabase } from './config/database.js';
import mqttClient from './config/mqtt.js';
import { config } from './config/env.js';
import { setupRoutes } from './routes/index.js';
import { SocketManager } from './websocket/socketManager.js';
import { TrafficLogic } from './services/trafficLogic.js';
import SensorLog from './models/SensorLog.js';
import cors from 'cors';
import logger from './config/logger.js';
import loggerMiddleware from './middleware/loggerMiddleware.js';
import { errorMiddleware } from './middleware/errorMiddleware.js';
import { controlPublish } from './utils/mqttUtils.js';

const app = express();
const server = http.createServer(app);
const socketManager = new SocketManager(server);
const trafficLogic = new TrafficLogic();
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const routes = setupRoutes(trafficLogic);
app.use(loggerMiddleware);
app.use('/api', routes);
app.use(errorMiddleware);

mqttClient.subscribe('traffic/sensors', (err) => {
    if (err) {
        logger.error('Failed to subscribe to traffic/sensors:', err);
    } else {
        logger.info('Subscribed to traffic/sensors');
    }
});

mqttClient.on('message', async (topic, message) => {
    if (topic === 'traffic/sensors') {
        try {
            const data = JSON.parse(message.toString());
            data.forEach(async (dataLane) => {
                const { lane, distance1, distance2 } = dataLane;
                trafficLogic.updateDistance(lane, distance1, distance2);

                logger.info(`Received sensor data: Lane ${lane}, Distance ${distance1}, ${distance2}`);

                const densityData = trafficLogic.getDensity();
                const log = {
                    A: { density: lane === 'A' ? densityData["A"] : 0 },
                    B: { density: lane === 'B' ? densityData["B"] : 0 },
                    C: {
                        density: lane === 'C' ? densityData["C"] : 0
                    },
                    timestamp: new Date().toLocaleString()
                };

                logger.debug("Log density data:", log);
                const logMongo = new SensorLog(log);
                await logMongo.save();
            });



        } catch (error) {
            logger.error('Error processing MQTT message:', error);
        }
    }
});

trafficLogic.startCycle();

async function trafficLoop() {
    try {     
        const state = trafficLogic.getStatus();
        socketManager.emitTrafficState(state);
        const controlPayload = trafficLogic.getControlPayload();
    
        if (controlPayload) {
            await controlPublish(controlPayload.lane, controlPayload.signal);
        }
    } catch (error) {
        logger.error('Error in traffic loop:', error);      
    } finally {
        setTimeout(trafficLoop, 1000); 
    }
}

trafficLoop();

const startServer = async () => {
    await connectDatabase();
    server.listen(config.server.port, () => {
        logger.info(`Server running on port ${config.server.port}`);
    });
};

startServer().catch((error) => {
    logger.error('Failed to start server:', error);
});
