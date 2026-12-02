const express = require('express')
const app = express()



// routers import statement
const healthRouter = require("./src/modules/health/health.router");
const fileRouter = require("./src/modules/file/file.router")
const jobRouter = require("./src/modules/job/job.router")


// necessary middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// app.get("/health")
app.use("/health", healthRouter);
app.use("/api/file", fileRouter)
app.use("/api/job", jobRouter)



module.exports = app;


