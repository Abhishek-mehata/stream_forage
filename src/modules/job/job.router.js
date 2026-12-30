const express = require('express')
const router = express.Router();

const {
    createJob,
    getAllJobs,
    getSpecificJob,
    downloadJob
} = require("./job.controller")

router.post("/:id", createJob)
router.get("/", getAllJobs)
router.get("/:id", getSpecificJob)
router.get("/download/:id", downloadJob)

module.exports = router;