// /modules/stream/csvProcessor.js
const fs = require("node:fs");
const path = require("node:path")
const { pipeline } = require("node:stream")
const { createCSVTransform } = require("./csvTransform");
const { csvParser } = require("./csvParser");
const { csvWriter } = require("./csvWriter")


// We are not using try...catch block because, stream pipeline() itself handles the 
function processCSV(filePath, outputPath = "./output/processed.ndjson") {

    return new Promise((resolve, reject) => {
        const absInputPath = path.resolve(filePath);
        const absOutputPath = path.resolve(outputPath);

        fs.mkdirSync(path.dirname(absOutputPath), {
            recursive: true
        });
        const readStream = fs.createReadStream(absInputPath, { encoding: "utf8" });
        const transformStream = createCSVTransform();

        pipeline(
            readStream,
            csvParser(),
            transformStream,
            csvWriter(absOutputPath),
            (error) => {

                if (error) {
                    return reject(error);
                }

                resolve({
                    outputPath: absOutputPath,
                    stats: transformStream.stats
                });
            }
        );
    });
}

module.exports = { processCSV }

if (require.main === module) {
    processCSV(
        path.resolve(__dirname, "../../../large-users.csv"),
        path.resolve(__dirname, "../../../output/large-users.ndjson")
    )
        .then(result => {
            console.log("Processing completed!");
            console.log(result);
        })
        .catch(error => {
            console.error("Processing failed:", error);
        });
}

// processCSV("./large-users.csv", "./output/large-users.ndjson");

