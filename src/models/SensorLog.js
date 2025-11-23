import mongoose from 'mongoose';

const sensorLogSchema = new mongoose.Schema({
    A : {
        density : {
            type: Number,
            required: true,
        }
    },
    B : {
        density : {
            type: Number,
            required: true,
        }
    },
    C : {
        density : {
            type: Number,
            required: true,
        }
    },
    timestamp: {
        type: Date,
        default: Date.now,
    },
});

export default mongoose.model('SensorLog', sensorLogSchema);
