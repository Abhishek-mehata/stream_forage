// /modules/job/jobWorker.js

// packages imports
const path = require("node:path");


// const { constants, access } = require("node:fs")
const { constants } = require("node:fs");
const { access } = require("node:fs/promises");

// model imoprts
const Job = require("./job.model");
const File = require("../file/file.model");

const { connectDB } = require("../config/db")

// helper functions
const { processCSV } = require("../stream/csvProcessor")

async function fileExists(absPath) {
    try {
        await access(absPath, constants.F_OK);
        return true;
    } catch (error) {
        return false;
    }
}


async function jobWorker() {
    let job;

    try {

        console.log(`[WORKER] Checking for pending jobs .... `)

        job = await Job.findOneAndUpdate(
            { status: "pending" }, // Filter : Target

            // Update whatever we need to update
            {
                $set: {
                    status: "in_progress",
                    startedAt: new Date(),
                }
            },

            // extra options
            {
                returnDocument: "after", // 	Returns the updated document
                sort: { createdAt: 1 }, // Picks the oldest pending job first
            }
        );

        if (!job) {
            console.log("No pending jobs found");
            return false;
        }

        console.log(`[WORKER] Pending Job claimed: ${job._id}`)

        const file = await File.findById(job.fileId);

        if (!file) {
            throw new Error("Associated file not found");
        }

        const storedFileName = file.storedFileName;
        const absFilePath = path.resolve(__dirname, `../../../uploads/${storedFileName}`);
        const exists = await fileExists(absFilePath)


        if (!exists) {
            throw new Error("Uploaded file does not exist");
        }

        const outputFileName = `${job._id}.ndjson`
        const absOutPath = path.resolve(__dirname, `../../../output/${outputFileName}`);
        // console.log(`Processing file: ${absOutPath}`)
        console.log(`[WORKER] Input: ${storedFileName}`)
        console.log(`[WORKER] Output: ${absOutPath}`);
        

        const result = await processCSV(absFilePath, absOutPath);
        // console.log(stats)


        const updatedJob = await Job.findByIdAndUpdate(
            job._id,

            {
                $set: {
                    status: "completed",
                    progress: 100,
                    completedAt: new Date(),
                    resultFileName: outputFileName,
                    stats: result.stats,
                    error: null
                }
            },
            {
                // new: true,
                returnDocument: "after",
                runValidators: true
            }
        )

        if (!updatedJob) {
            throw new Error("Could not update completed job");
        }

        console.log(`Job completed: ${job._id}`)
        return true
    }
    catch (error) {
        console.error("Worker error:", error);

        if (job) {
            try {
                await Job.findByIdAndUpdate(
                    job._id,
                    {
                        $set: {
                            status: "failed",
                            error: error.message,
                            completedAt: new Date(),
                            resultFileName: null
                        }
                    },
                    { runValidators: true }
                );

                console.log("Job marked as failed:", job._id);

            } catch (updateError) {
                console.error("Failed to update job:", updateError);
            }
        }

        return Boolean(job);
    }
}

module.exports = { jobWorker }