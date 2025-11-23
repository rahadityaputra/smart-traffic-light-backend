import winston from 'winston';

const logConfiguration = {
    format: winston.format.combine(
        winston.format.timestamp({
            format: 'YYYY-MM-DD HH:mm:ss'
        }),
        winston.format.printf(info => `${info.timestamp} ${info.level}: ${info.message}`)
    ),
    level: 'info',
    transports: [
        new winston.transports.Console()]
};

const logger = winston.createLogger(logConfiguration);

export default logger;