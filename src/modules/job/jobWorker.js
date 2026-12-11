// /modules/job/jobWorker.js
const Job = require("./job.model");
const File = require("../file/file.model");


const path = require("node:path");
const { constants, access } = require("node:fs")

async function fileExists(absPath) {
    try {
        await access(absPath, constants.F_OK);
        return true;
    } catch (error) {
        return false;
    }
}


async function jobWorker() {
    try {
        const job = await Job.findOneAndUpdate(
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
                new: true, // 	Returns the updated document
                sort: { createdAt: 1 }, // Picks the oldest pending job first
            }
        );

        if (!job) {
            console.log("No pending jobs found");
            return;
        }

        const file = await File.findById(job.fileId);

        if (!file) {
            console.log("Associated file not found");
            return;
        }
        const storedFileName = file.storedFileName;
        const absPath = path.resolve(__dirname, `../../../uploads/${storedFileName}`);
        const exists = await fileExists(absPath)

        if (!exists) {
            console.log("File doesnot exists");
            return;
        }

        console.log(absPath)

    } catch (error) {
        console.error("Worker error:", error);
    }
}

module.exports = { jobWorker };