const { Schema, model } = require("mongoose")


const fileSchema = new Schema({
    originalName: {
        type: String,
        required: true
    },

    storedFileName: {
        type: String,
        required: true,
        unique: true
    },

    fileSize: {
        type: Number,
        required: true,
        min: 1
    },

    mimeType: { // MIME type reported for the uploaded file
        type: String,
        required: true
    },

    status: {
        type: String,
        enum: ["uploaded", "processing", "processed", "failed"],
        default: "uploaded",
        required: true
    }
}, {
    timestamps: true
});


const File = model("File", fileSchema);
module.exports = File;