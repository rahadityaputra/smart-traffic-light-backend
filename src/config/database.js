import mongoose from 'mongoose';
import { config } from './env.js';
import logger from './logger.js';

export const connectDatabase = async () => {
    try {
        await mongoose.connect(config.database.uri);
        logger.info('Connected to MongoDB');
    } catch (error) {
        logger.error('Database connection error:', error);
        process.exit(1);
    }
};
