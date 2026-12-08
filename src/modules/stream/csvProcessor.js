// /modules/stream/csvProcessor.js
const fs = require("node:fs");
const { pipeline } = require("node:stream")
const { createCSVTransform } = require("./csvTransform");
const { csvParser } = require("./csvParser");



function processCSV(filePath = "./demo.csv") {
    try {

        const readStream = fs.createReadStream(filePath, { encoding: "utf-8" });
        const transformStream = createCSVTransform();

        // pipe the read stream to the transform stream
        // readStream.pipe(transformStream);
        pipeline(
            readStream,
            csvParser(),
            transformStream,
            (error) => {
                if (error) {
                    console.log("Pipeline failed at /modules/stream/csvProcessor.js : ", error.message);
                    return;
                }
                console.log("CSV Processing Completed");
            }
        )

        transformStream.on("data", (chunk) => {
            console.log(chunk.toString());
        })
    } catch (error) {
        console.error(error);
    }
}

processCSV("./data.csv");


