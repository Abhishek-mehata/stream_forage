const path = require("node:path");

// 1. Join paths
console.log(path.join("src", "modules", "stream", "csvProcessor.js"));

// 2. Resolve paths
console.log(path.resolve("src", "modules", "stream", "csvProcessor.js"));

// // 3. Current directory
console.log(process.cwd());

// // 4. Current file directory


// // 5. Absolute path check
console.log(path.isAbsolute("/Users/test/file.csv"));
console.log(path.isAbsolute("./file.csv"));

// // 6. Get filename
console.log(path.basename("/users/data/users.csv"));

// // 7. Get extension
console.log(path.extname("/users/data/users.csv"));

// // 8. Get directory
console.log(path.dirname("/users/data/users.csv"));



console.log(__dirname);