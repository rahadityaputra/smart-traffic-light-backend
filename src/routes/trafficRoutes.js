import express from 'express';
import { createTrafficController } from '../controllers/trafficController.js';

const router = express.Router();

export const setupTrafficRoutes = (trafficLogic) => {
    const { getStatus, getHistory, changeMode, getMode, manualControl, getDensity} = createTrafficController(trafficLogic);

    router.get('/status', getStatus);
    router.get('/density', getDensity);
    router.get('/history', getHistory);
    router.post('/mode', changeMode);
    router.get('/mode', getMode);
    router.post('/control', manualControl);

    return router;
};

export default router;
