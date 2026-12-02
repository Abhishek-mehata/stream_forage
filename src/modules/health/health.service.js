// health.controller.js
const os = require('os');
const cluster = require('cluster');
const mongoose = require("mongoose")


const getDatabaseStatus = () => {
    const dbStatus = mongoose.connection.readyState;

    if (dbStatus === 1) return "connected";

    if (dbStatus == 2) return "connecting";

    if (dbStatus === 3) return "disconnecting";

    if (dbStatus === 0) return "disconnected";

    return "Unknown"
}

const getWorkerStatus = () => {
    if (!cluster.isPrimary) {
        return [];
    }

    return Object.values(cluster.workers || {}).map(
        (worker) => ({
            workerId: worker.id,
            status: worker.isDead() ? "dead" : "alive"
        })
    );
};

const getSystemHealth = () => {
    const memory = process.memoryUsage();

    // const systemMemory = {
    //     total: os.totalmem(), // Returns the total amount of system memory in bytes as an integer.
    //     free: os.freemem(), // Returns the amount of free system memory in bytes as an integer.
    //     used: os.totalmem() - os.freemem(), // gives the used RAM getting
    // };

    const systemMemory = {
        total: Number((os.totalmem() / 1024 / 1024).toFixed(2)),
        free: Number((os.freemem() / 1024 / 1024).toFixed(2)),
        used: Number(((os.totalmem() - os.freemem()) / 1024 / 1024).toFixed(2)),
        unit: "MB"
    };


    const databaseStatus = getDatabaseStatus();
    const workerStatus = getWorkerStatus();

    const health = {
        status: "healthy",

        uptime: process.uptime(),
        systemUptime: os.uptime(),

        memoryUsage: {
            heapUsed: Number((memory.heapUsed / 1024 / 1024).toFixed(2)),
            heapTotal: Number((memory.heapTotal / 1024 / 1024).toFixed(2)),
            rss: Number((memory.rss / 1024 / 1024).toFixed(2)),
            unit: "MB"
        },

        systemMemory,
        databaseStatus,
        workerStatus,

        cpu: {
            architecture: os.arch(),
            platform: os.platform(),
            cores: os.cpus().length,
            loadAverage: os.loadavg()
        },

        checkedAt: new Date()
    };

    // Basic health evaluation
    if (databaseStatus === "disconnected") {
        health.status = "unhealthy";
    } else if (databaseStatus !== "connected") {
        health.status = "degraded"
    }

    return health
}





module.exports = { getSystemHealth };





// uptime
// How many seconds the Node.js process has been running.
// It resets when the server restarts.

// systemUptime
// How long the computer/server operating system has been running.
// It does not reset when your Node.js server restarts.


// heapUsed
// Memory currently being used by JavaScript objects and variables in Node.js.

// heapTotal
// Memory reserved by Node.js for the JavaScript heap.
//  It can be larger than heapUsed because Node.js reserves extra memory for future use.


// rss
// Resident Set Size
//  the total physical RAM currently used by the Node.js process.
// It includes the heap, variables, buffers, and native module memory.


// platform
// Operating system, such as darwin (macOS), linux, or win32 (Windows).


// cores
// Number of CPU cores detected.

// loadAverage
// Average number of tasks waiting for or using 
// the CPU over the last 1, 5, and 15 minutes. 
// It is not a percentage.

// These all memory parameters are stored in bytes
// not in megabytes

