import { Server } from 'socket.io';
import logger from '../config/logger.js';

export class SocketManager {
    constructor(server) {
        this.io = new Server(server, {
            cors: {
                origin: "*",
                methods: ["GET", "POST"]
            }
        });
        this.io.on('connection', (socket) => {
            logger.info('Client connected:', socket.id);
            socket.on('disconnect', () => {
                logger.info('Client disconnected:', socket.id);
            });
        });
    }

    emitTrafficState(state) {
        this.io.emit('traffic_state', state);
    }
}
