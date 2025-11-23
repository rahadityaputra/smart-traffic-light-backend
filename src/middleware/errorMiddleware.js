import logger from '../config/logger.js';

export const errorMiddleware = (err, req, res, next) => {
    logger.error(err.stack);
    res.status(500).json({ error: 'Internal Server Error' });
};

export default errorMiddleware;