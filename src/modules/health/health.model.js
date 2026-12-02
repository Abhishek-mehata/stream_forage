const mongoose = require("mongoose");

const healthSchema = new mongoose.Schema({
    status: {
        type: String,
        enum: ["healthy", "degraded", "unhealthy"],
        required: true
    },

    uptime: {
        type: Number,
        required: true
    },

    memoryUsage: {
        heapUsed: Number,
        heapTotal: Number,
        rss: Number
    },

    databaseStatus: {
        type: String,
        enum: ["connected", "disconnected", "unknown"]
    },

    workerStatus: [{
        workerId: Number,
        status: String
    }],

    checkedAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model("Health", healthSchema);