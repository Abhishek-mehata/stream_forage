// /module/middleware/uploadMiddleware.js
const multer = require("multer");
const path = require("node:path");
const fs = require("node:fs");
const crypto = require("node:crypto");



// <form
//     action="/profile"
//     method="POST"
//     enctype="multipart/form-data"
// >



// Project root
const uploadDir = path.resolve(__dirname, "../../../uploads");

// ensure upload directory exists
fs.mkdirSync(uploadDir, { recursive: true });
// mkdirSync - Synchronously creates a directory

const storage = multer.diskStorage({
    destination: function (req, file, callback) {
        return callback(
            null,
            uploadDir
        )
    },

    filename: function (req, file, callback) {

        const uniqueName = crypto.randomUUID(); // generates a random cryptographic id
        const extension = path.extname(file.originalname).toLowerCase();

        return callback(
            null,
            `${uniqueName}${extension}`
        );
    }
});

// validate the file type (.csv)
function fileFilter(req, file, callback) {
    const extension = path.extname(file.originalname).toLowerCase();

    if (extension !== ".csv") {
        return callback(new Error("Only CSV files are allowed"));
    }

    // return callback(null, true)
    callback(null, true)
}



// Configure the Actual Multer
const upload = multer({
    storage: storage,
    limits: {
        fileSize: 10 * 1024 * 1024, // 10 MB
        files: 1
    },
    fileFilter: fileFilter
});



// Actual Middleware factory
function uploadSingle(fieldName = "file") {
    return upload.single(fieldName)
}

module.exports = {
    uploadSingle
}