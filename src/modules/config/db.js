// db.js
// require("dotenv").config();


const path = require("node:path");

require("dotenv").config({
    path: path.resolve(__dirname, "../../../.env")
});


const mongoose = require('mongoose');

const connectDB = async () => {
    try {
        const dbUrl = process.env.MONGODB_URL;
        const dbName = process.env.DB_NAME;


        if (!dbUrl || !dbName) {
            throw new Error("MongoDB URL or database name is missing");
        }

        await mongoose.connect(dbUrl, {
            dbName: dbName
        });

        console.log("Database Connected Successfully!");
    } catch (err) {
        // return new Error("DB connection Error: ", err)
        console.error("DB connection error: ", err.message)
        throw err;
    }
}


async function disconnectDB() {
    await mongoose.disconnect();
}

module.exports = { connectDB, disconnectDB }