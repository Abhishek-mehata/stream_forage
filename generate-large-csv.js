
const fs = require("node:fs");

const writeStream = fs.createWriteStream("./large-users.csv");

writeStream.write("name,email,age\n");

for (let i = 1; i <= 500000; i++) {
    writeStream.write(
        `User${i},user${i}@gmail.com,${20 + (i % 40)}\n`
    );
}

writeStream.end();

writeStream.on("finish", () => {
    console.log("Large CSV generated successfully");
});

writeStream.on("error", (error) => {
    console.error("Generation failed:", error.message);
});
