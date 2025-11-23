import mqttClient from '../config/mqtt.js';
import SensorLog from '../models/SensorLog.js';
import logger from '../config/logger.js';

export const createTrafficController = (trafficLogic) => {
    const getStatus = async (req, res) => {
        try {
            const status = trafficLogic.getStatus();
            res.json(status);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    };
    const getDensity = async (req, res) => {
        try {
            const density = trafficLogic.getDensity();
            res.json(density);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    };

    const getHistory = async (req, res) => {
        try {
            const logs = await SensorLog.find()
                .sort({ timestamp: -1 })
                .limit(100);
            logger.debug('Retrieved sensor logs:', logs);
            res.json(logs);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    };

    const getMode = async (req, res) => {
        try {
            const mode = trafficLogic.mode;
            res.json({ mode });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    };

    const changeMode = async (req, res) => {
        logger.debug('Request body for mode change:', req.body);
        const { mode } = req.body;
        logger.info("Mode will be changed to:", mode);
        if (!mode || (mode !== 'auto' && mode !== 'manual')) {
            logger.error('Invalid mode received:', mode);

            return res.status(400).json({ error: 'Invalid mode. Must be AUTO or MANUAL.' });
        }
        try {
            trafficLogic.changeMode(mode.toUpperCase());

            res.json({ mode: mode, message: `Mode changed to ${mode.toUpperCase()}` });
        } catch (error) {
            logger.error('Error changing mode:', error);

            res.status(500).json({ error: error.message });
        }
    };

    const manualControl = async (req, res) => {
        logger.debug('Request body for manual control:', req.body);
        const { lane, signal } = req.body;
        if (!lane) {
            return res.status(400).json({ error: 'Invalid lane' });
        }

        if (!signal) {
            return res.status(400).json({ error: 'Invalid signal' });
        }
        try {
            logger.info('Manual control - Lane:', lane, 'Signal:', signal);
            const controlPayload = {
                lane: lane,
                signal: signal.toUpperCase(),
            }
            const options = {
                qos: 1,
                retain: true
            };
            mqttClient.publish('traffic/control', JSON.stringify(controlPayload), options);
            res.json({ message: `control manually successfully` });
        } catch (error) {
            logger.error('Error in manual control:', error);

            res.status(500).json({ error: error.message });
        }
    };
    return { getStatus, getHistory, changeMode, getMode, manualControl, getDensity };
};
