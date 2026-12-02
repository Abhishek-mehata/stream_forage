// file.router.js

const express = require('express')
const router = express.Router();
const { uploadSingle } = require("../middleware/uploadMiddleware")
const { uploadFile, getFilesInfo, getSpecificFileInfo } = require("./file.controller");

router.get("/", getFilesInfo)
router.get("/:id", getSpecificFileInfo)
router.post("/upload", uploadSingle("file"), uploadFile);

module.exports = router;
