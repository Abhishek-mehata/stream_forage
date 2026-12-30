const { Schema, model } = require("mongoose");

const jobSchema = new Schema({
    fileId: {
        type: Schema.Types.ObjectId,
        // this lets mongodb to know that this field is a reference to another document in the database

        ref: "File",
        required: true
    },

    status: { // Current processing state
        type: String,
        enum: ["pending", "in_progress", "completed", "failed"],
        default: "pending",
        required: true
    },
    progress: { // it tracks the processing progress in percentage (0% to 100%)
        type: Number,
        default: 0,
        min: 0,
        max: 100
    },

    // -- stats --
    stats: {
        totalRecords: {
            type: Number,
            default: 0
        },
        validRecords: {
            type: Number,
            default: 0
        },
        invalidRecords: {
            type: Number,
            default: 0
        },
        invalidEmails: {
            type: Number,
            default: 0
        },
        invalidAges: {
            type: Number,
            default: 0
        },
    },
    // -- stats --

    error: {
        type: String,
        default: null
    },

    resultFileName: { // Name of the processed output file
        type: String,
        default: null
    },
    startedAt: {
        type: Date,
        default: null
    },
    completedAt: {
        type: Date,
        default: null
    },

}, { timestamps: true });


const Job = model("Job", jobSchema);
module.exports = Job;