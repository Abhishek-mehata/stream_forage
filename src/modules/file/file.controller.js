
const File = require("./file.model");
const fs = require("node:fs/promises");

async function uploadFile(req, res) {
    let uploadedFilePath;
    try {

        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: "No file uploaded"
            });
        }

        const file = req.file;
        uploadedFilePath = file.path;

        const dbUpload = await File.insertOne({
            originalName: file.originalname,
            storedFileName: file.filename,
            fileSize: file.size,
            mimeType: file.mimetype,
            status: "uploaded"
        });

        return res.status(201).json({
            success: true,
            message: "File uploaded successfully",
            file: {
                id: dbUpload._id,
                originalName: file.originalname,
                filename: file.filename,
                mimetype: file.mimetype,
                size: file.size,
                path: file.path
            }
        });
    } catch (error) {

        console.log("FIle Upload Error");
        if (uploadedFilePath) {
            try {
                await fs.unlink(uploadedFilePath);
            } catch (cleanupError) {
                console.error(
                    "Uploaded file cleanup failed:",
                    cleanupError
                );
            }
        }
        return res.status(500).json({
            msg: "Internal Server",
            error: error.message
        })
    }
}

// function filterFileInfo() {}


async function getFilesInfo(req, res) {
    try {
        // get files data from the Database
        const files = await File.find({});

        // if (!files) {
        //     return res.status(401).json({
        //         success: false,
        //         message: "Database fetch error occured"
        //     })
        // }

        // filter file informations for client
        const filteredFiles = files.map(file => ({
            id: file._id,
            name: file.originalName,
            type: file.mimeType,
            status: file.status,
            uploadedAt: file.createdAt
        }))

        return res.status(200).json({
            success: true,
            data: filteredFiles
        })

    } catch (error) {
        return res.status(500).json({
            status: false,
            message: "Internal Server Error",
            error: error.message
        });
    }
}



// file/:id
async function getSpecificFileInfo(req, res) {
    try {
        const fileId = req.params.id; // e.g. '123'

        if (!fileId) {
            return res.status(402).json({
                success: false,
                message: "Please provide file id"
            })
        }

        const fileInfo = await File.findById(fileId)

        if (!fileInfo) {
            return res.status(400).json({
                success: false,
                message: "The file id is not correct or doesnot exist"
            });
        }

        return res.json({
            success: true,
            data: {
                id: fileInfo._id,
                name: fileInfo.originalName,
                type: fileInfo.mimeType,
                status: fileInfo.status,
                uploadedAt: fileInfo.createdAt
            }
        })
    } catch (error) {
        return res.status(500).json({
            status: false,
            message: "Internal Server Error",
            error: error.message
        });
    }
}
module.exports = {
    uploadFile,
    getFilesInfo,
    getSpecificFileInfo
}
