// /modules/streams/csvWriter.js
const fs = require("node:fs")

function csvWriter(destination) {
    return fs.createWriteStream(destination, {
        encoding: "utf-8"
    })
}

module.exports = {
    csvWriter
};