// /modules/stream/csvProcessor.js
const fs = require("node:fs");
const path = require("node:path")
const { pipeline } = require("node:stream")
const { createCSVTransform } = require("./csvTransform");
const { csvParser } = require("./csvParser");
const { csvWriter } = require("./csvWriter")


// testing imports
const memory = process.memoryUsage();


const startTime = performance.now();


// We are not using try...catch block because, stream pipeline() itself handles the 
function processCSV(filePath, outputPath = "./output/ndjson") {

    const absInputPath = path.resolve(filePath);
    const absOutputPath = path.resolve(outputPath);

    // ensure that output directory exists
    fs.mkdirSync(path.dirname(absOutputPath), {
        recursive: true
    });


    const readStream = fs.createReadStream(absInputPath, { encoding: "utf-8" });
    const transformStream = createCSVTransform();

    // pipe the read stream to the transform stream
    pipeline(
        readStream,
        csvParser(),
        transformStream,
        csvWriter(absOutputPath),
        (error) => {

            if (error) {
                console.log(error)


                if (error.code === "ENOENT") {
                    console.log("Input CSV file doesn't exist")
                }

                if (error.code === "ENOSPC") {
                    console.log("Not enough disk space")
                }
                return;
            }

            console.log("CSV Processing Completed Successfully");
            console.log("Processing Statistics:");
            console.log(transformStream.stats);
            console.log("Output saved at:", absOutputPath);

            // testing
            console.log({
                heapUsed: (memory.heapUsed / 1024 / 1024).toFixed(2) + " MB",
                rss: (memory.rss / 1024 / 1024).toFixed(2) + " MB"
            });

            const endTime = performance.now();

            console.log(
                "Processing Time:",
                ((endTime - startTime) / 1000).toFixed(2),
                "seconds"
            );
        },
    )
}

// if (require.main === module) {
//     processCSV("./users.csv", "./output/users.ndjson");
// }


// module.exports = { processCSV }




processCSV("./large-users.csv", "./output/large-users.ndjson");