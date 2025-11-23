import express from 'express';
import { setupTrafficRoutes } from './trafficRoutes.js';

export const setupRoutes = (trafficLogic) => {
    const router = express.Router();
    const trafficRoutes = setupTrafficRoutes(trafficLogic);

    router.use('/traffic', trafficRoutes);

    return router;
};
