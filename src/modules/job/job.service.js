// const path = require("node:path")
// const Job = require("./job.model")


// // to check weather a output file exists
// const { access } = require("node:fs/promises");
// const { constants } = require("node:fs");

// async function fileExists(absPath) {
//     try {
//         await access(absPath, constants.F_OK);
//         return true;
//     } catch (error) {
//         return false;
//     }
// }




// function createHttpError(message, statusCode) {
//     const error = new Error(message);
//     error.statusCode = statusCode;
//     return error;
// }



// async function downloadJobResult(id) {
//     const job = await Job.findById(id);

//     if (!job) {
//         throw createHttpError(400, "Invalid job ID")
//     }


//     if (job.status !== "completed") {
//         throw new Error("Job is Not completed")
//     }

//     if (!job.resultFileName) {
//         throw new Error("Job result filename is missing")
//     }

//     const outFileName = job.resultFileName;

//     if (!/^[a-f\d]{24}\.ndjson$/i.test(outFileName)) {
//         throw new Error("Invalid output filename");
//     }
//     const absoluteOutPath = path.resolve(__dirname, `../../../output/${outFileName}`)
//     const exists = await fileExists(absoluteOutPath)

//     if (!exists) {
//         throw new Error("Output File does not exists")
//     }

//     return absoluteOutPath

// }

// module.exports = {
//     downloadJobResult
// }



const path = require("node:path")
const Job = require("./job.model")


// to check weather a output file exists
const { access } = require("node:fs/promises");
const { constants } = require("node:fs");

function createHttpError(message, statusCode) {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
}

async function fileExists(absPath) {
    try {
        await access(absPath, constants.F_OK);
        return true;
    } catch (error) {
        return false;
    }
}


async function downloadJobResult(id) {
    const job = await Job.findById(id);

    if (!job) {
        throw createHttpError("Job doesnot exists", 404);
    }


    if (job.status !== "completed") {
        throw createHttpError("Job is Not completed", 409);
    }

    if (!job.resultFileName) {
        throw createHttpError("Job result filename is missing", 500);
    }

    const outFileName = job.resultFileName;

    if (!/^[a-f\d]{24}\.ndjson$/i.test(outFileName)) {
        throw createHttpError("Invalid output filename", 400);
    }
    const absoluteOutPath = path.resolve(__dirname, `../../../output/${outFileName}`)
    const exists = await fileExists(absoluteOutPath)

    if (!exists) {
        throw createHttpError("Output File does not exists", 404);
    }

    return absoluteOutPath

}

module.exports = {
    downloadJobResult
}
