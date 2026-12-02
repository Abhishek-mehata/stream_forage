// const app = require("./app");
// const PORT = process.env.PORT || 3000;


// const { connectDB } = require("./src/modules/config/db")
// connectDB()

// const server = app.listen(PORT, () => {
//     console.log(`Server running on port ${PORT}`);
// });

// module.exports = server;




require("dotenv").config();
const app = require("./app");
const PORT = process.env.PORT || 3000;

const { connectDB } = require("./src/modules/config/db");

async function startServer() {
    try {
        await connectDB();

        const server = app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });

        // module.exports = server;
        return server

    } catch (error) {
        console.error("Server startup failed:", error.message);
        process.exit(1);
    }
}

startServer();
