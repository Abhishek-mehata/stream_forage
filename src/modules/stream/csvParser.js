// modules/stream/csvParser.js

const { parse } = require("csv-parse")


function csvParser() {
    return parse({
        columns: true,
        skip_empty_lines: true,
        trim: true,
        bom: true
    })
}

// columns: true	        Uses the first row as object keys
// skip_empty_lines: true	Ignores empty rows
// trim: true	            Removes surrounding whitespace
// bom: true	            Handles UTF-8 BOM at the beginning of files

module.exports = {
    csvParser
}