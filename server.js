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


// 1. Hype Cycles vs. Production Reality: Look up the Gartner Hype Cycle. Why do technologies get massively overhyped early on, crash into disillusionment, and only later find their actual, realistic use cases?
// 2. Switching Costs in Tech: Why do massive companies still run on older languages (like COBOL in banking or C++ in gaming) even when "better" languages exist? (Hint: Think about legacy code, retraining engineers, and risk).
// 3. Abstraction vs. Metal: Python is slow, yet it runs the fastest AI models in the world. How does Python act as a "glue language" over C, C++, and CUDA? Understanding this will make you immune to surface-level language debates.
// 4. First-Principles Thinking in CS: If you deeply understand algorithms, linear algebra, memory management, and system design, how long does it actually take to pick up a new programming language syntax later in your career? (Spoiler: Usually a few weeks, not years).