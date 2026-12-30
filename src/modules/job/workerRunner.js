

const { jobWorker } = require("./jobWorker")
const { connectDB, disconnectDB } = require("../config/db")

// graceful shutdown variable
let isShuttingDown = false

function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}


function stopWorker() {
    if (isShuttingDown) return;

    console.log("\nShutdown signal received.")
    console.log("Finishing current job before shutting down...")
    isShuttingDown = true
}


async function workerRunner() {
    try {

        await connectDB();
        console.log("Worker connected to MongoDB");

        process.on("SIGINT", stopWorker);
        process.on("SIGTERM", stopWorker);


        while (!isShuttingDown) {
            try {
                const result = await jobWorker();

                if (result === false && !isShuttingDown) {
                    await sleep(3000);
                }

            } catch (error) {
                console.error("Unexpected Error: ", error.message);

                if (!isShuttingDown) {
                    await sleep(3000)
                }
            }
        }
    
    } finally {
        console.log("Closing MongoDB connection...");
        await disconnectDB();
        console.log("Worker shut down successfully.");
    }

}




if (require.main === module) {
    workerRunner().catch(console.error);
}

module.exports = {
    workerRunner
}

