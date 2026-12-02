const express = require('express')
const router = express.Router();

const {
    createJob,
    getAllJobs,
    getSpecificJob
} = require("./job.controller")

router.post("/:id", createJob)
router.get("/", getAllJobs)
router.get("/:id", getSpecificJob)




module.exports = router;