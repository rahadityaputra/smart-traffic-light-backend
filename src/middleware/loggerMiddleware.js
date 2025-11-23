import logger from "../config/logger.js";

const loggerMiddleware = (req, _, next) => {
    logger.info(`${req.method} ${req.url}`);
    next();
};

export default loggerMiddleware;