// /modules/stream/csvTransform.js
const stream = require("node:stream");



function createCSVTransform() {
    return new stream.Transform({
        remainingData: "",

        transform(chunk, encoding, callback) { // receive chunk
            this.remainingData += chunk.toString();

            const lastNewLine = this.remainingData.lastIndexOf("\n");
            if (lastNewLine == -1) {
                return callback();
            }

            // TODO 1: Extract complete rows
            // completeData contains only complete rows
            const completeData = this.remainingData.slice(0, lastNewLine);

            // TODO 2: Preserve incomplete row
            this.remainingData = this.remainingData.slice(lastNewLine + 1);

            // TODO 3: Convert complete rows into tab-seperated data
            const proceededData = completeData.split("\n").map(row => row.split(",").join("\t")).join("\n");

            // push transformed data to next stream
            // TODO 4: callback the proceeded data
            return callback(null, proceededData + "\n");
        },

        // process remaining data when stream ends
        flush(callback) {
            if (this.remainingData.length > 0) {
                const proceddedData = this.remainingData.split(",").join("\t");
                this.push(proceddedData + "\n")
            }
            callback()
        }
    })
}

module.exports = {
    createCSVTransform
}