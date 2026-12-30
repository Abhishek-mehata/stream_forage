const fs = require("node:fs"); // to validate if file exists before creating a job
const path = require("node:path");



const File = require("../file/file.model");
const Job = require("./job.model");
const { downloadJobResult } = require("./job.service");

// POST /api/job/:id
async function createJob(req, res) {
    try {
        // const { fileId } = req.body;
        const fileId = req.params.id;


        if (!fileId) {
            return res.status(400).json({
                success: false,
                message: "Provide authentic file id"
            })
        }

        const file = await File.findById(fileId);
        if (!file) {
            return res.status(404).json({
                success: false,
                message: "File not found"
            });
        }

        // implement file validation logic
        const filePath = path.join(__dirname, "../../../uploads", file.storedFileName);
        const fileExists = fs.existsSync(filePath);
        if (!fileExists) {
            return res.status(404).json({
                success: false,
                message: "Uploaded file is missing from storage"
            })
        }



        const job = await Job.insertOne({
            fileId: file._id,
            status: "pending",
            progress: 0,
            resultFileName: null,
            startedAt: null,
            completedAt: null
        });

        return res.status(201).json({
            success: true,
            message: "Job created successfully",
            data: job
        });
    } catch (error) {

        return res.status(500).json({
            success: false,
            message: "Internal server error",
        })

    }
}


// GET /api/job/
async function getAllJobs(req, res) {
    try {
        const jobs = await Job.find({});
        // return res.json(jobs)

        if (!jobs || jobs.length === 0) {
            return res.status(404).json({
                "success": true,
                data: []
            })
        }

        const filteredJobs = jobs.map(job => ({
            id: job._id,
            fileId: job.fileId,
            status: job.status,
            progress: job.progress,
            resultFileName: job.resultFileName,
            startedAt: job.startedAt,
            completedAt: job.completedAt
        }));

        return res.status(200).json({
            success: true,
            data: filteredJobs
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Internal server error",
        })
    }
}


// GET /api/job/:id
async function getSpecificJob(req, res) {
    try {
        const jobId = req.params.id;
        if (!jobId) {
            return res.status(400).json({
                success: false,
                message: "Please provide job id"
            })
        }

        const jobInfo = await Job.findById(jobId);

        if (!jobInfo) {
            return res.status(404).json({
                success: false,
                message: "The job id is not correct or doesnot exist in Database"
            });
        }


        return res.status(200).json({
            success: true,
            data: {
                id: jobInfo._id,
                fileId: jobInfo.fileId,
                status: jobInfo.status,
                progress: jobInfo.progress,
                resultFileName: jobInfo.resultFileName,
                startedAt: jobInfo.startedAt,
                completedAt: jobInfo.completedAt
            }
        })

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        })
    }
}


async function downloadJob(req, res) {
    try {
        const jobId = req.params.id;

        const outputPath = await downloadJobResult(jobId);

        return res.download(outputPath, (error) => {
            if (!error) {
                return;
            }

            console.error("Job download failed:", error);
            if (res.headersSent) {
                res.destroy(error);
                return;
            }

            return res.status(500).json({
                success: false,
                message: "Failed to download job result"
            });
        });
    } catch (error) {
        console.error("Job download error:", error);

        if (error.name === "CastError") {
            return res.status(400).json({
                success: false,
                message: "Invalid job id"
            });
        }

        const statusCode = error.statusCode || 500;
        const message = error.statusCode ? error.message : "Internal Server Error";

        return res.status(statusCode).json({
            success: false,
            message
        });
    }
}

module.exports = {
    createJob,
    getAllJobs,
    getSpecificJob,
    downloadJob
}
