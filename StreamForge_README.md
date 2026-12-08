# StreamForge
## Distributed File Processing & Analytics Platform

> A hands-on Node.js backend engineering capstone focused on REST APIs, file uploads, Node.js Streams, Cluster, IPC, worker lifecycle management, health checks, and graceful shutdown.

**Target build time:** 3–5 days  
**Recommended pace:** 5 days  
**Primary goal:** Build a reliable single-machine Node.js backend that accepts large CSV files, processes them with streaming pipelines, and serves requests through multiple Node.js cluster workers.

---

## 1. Project Overview

StreamForge is a backend platform for uploading, validating, transforming, and analyzing large CSV files without loading the entire file into memory.

Imagine a business uploading a CSV containing hundreds of thousands or millions of transaction records. The platform should:

1. Accept a CSV upload through an API.
2. Validate the upload and create a processing job.
3. Process the file using Node.js Streams.
4. Parse, validate, normalize, and analyze records incrementally.
5. Write the processed output to disk.
6. Track job status and progress.
7. Let clients inspect a job and download its result.
8. Serve HTTP requests through multiple Node.js cluster workers.
9. Detect worker failures and recover where practical.
10. Expose health endpoints and shut down gracefully.

The application should remain responsive while a large file is being processed.

### What this project is — and is not

This first version is a **single-machine, multi-process Node.js application**. Node.js Cluster can distribute incoming connections among workers, but it does not automatically create a distributed job queue or shared memory.

For the 3–5 day version:
- Use local disk for uploaded and processed files.
- Use an in-memory job registry and a controlled processing queue.
- Use Cluster for HTTP worker processes.
- Use IPC for worker lifecycle messages and basic coordination.
- Keep the design modular so MongoDB, Redis, BullMQ, Docker, and Nginx can be added later.

An in-memory registry is intentionally a learning-stage choice: jobs and their metadata are lost if the primary process or entire application exits. Local files are also not automatically shared across machines.

---

## 2. Learning Outcomes

By completing StreamForge, you should be able to explain and demonstrate:

- REST API design with Express.
- Multipart file uploads and upload validation.
- Readable, Writable, and Transform streams.
- Object mode and stream pipelines.
- Backpressure and why it matters.
- Stream error propagation and cleanup.
- Node.js Cluster primary and worker processes.
- IPC using `process.send()` and message listeners.
- Worker creation, exit detection, and restart policy.
- Liveness versus readiness checks.
- Graceful shutdown using `SIGTERM` and `SIGINT`.
- Basic load and failure testing.
- The limitations of local in-memory state in a multi-process application.

---

## 3. Scope and Features

### Must-have features

#### A. REST API
- Upload a CSV file. ✅
- List processing jobs.
- Get one job by ID. ✅
- Cancel a queued job.
- Download a completed output file.
- Get overall, liveness, readiness, and worker health.

#### B. Streaming file processing
- Read input incrementally. ✅
- Parse CSV rows  incrementally. ✅
- Validate required fields. ✅
- Normalize values. ✅
- Calculate summary statistics. ✅
- Write valid rows to an output CSV. ✅
- Count invalid rows and record a bounded sample of validation errors. ✅
- Use `pipeline()` or `stream/promises` `pipeline()` for correct error handling. ✅
- Do not use `readFile()` to load the entire large CSV into memory. ✅

#### C. Job lifecycle
Use these states:

`queued` → `processing` → `completed`

Possible alternate states:

`queued` → `cancelled`  
`processing` → `failed`

Each job should track:
- `id`
- `originalName`
- `status`
- `createdAt`
- `startedAt`
- `completedAt`
- `totalRows`
- `processedRows`
- `validRows`
- `invalidRows`
- `errorMessage`
- `outputFile`

#### D. Cluster and process management
- Start a primary process.
- Fork a configurable number of HTTP workers.
- Each worker starts the Express application.
- Log worker online, listening, disconnect, and exit events.
- Restart an unexpectedly exited worker with a restart limit/backoff.
- Stop accepting new work during shutdown.
- Gracefully close HTTP servers and active processing.
- Use IPC for worker status messages.

#### E. Health and diagnostics
- Liveness endpoint.
- Readiness endpoint.
- Worker status endpoint.
- Basic runtime metrics: PID, uptime, memory usage, and CPU usage where practical.
- Readiness should fail when the worker is shutting down or required dependencies are unavailable.

### Stretch features — only after the core works
- MongoDB persistence for job metadata.
- Redis and BullMQ for shared job queues.
- Authentication and per-user job ownership.
- Rate limiting.
- Idempotency keys.
- WebSocket progress updates.
- Docker and Docker Compose.
- Nginx reverse proxy and load balancing.

Do not let stretch features prevent completion of the core project.

---

## 4. Technology Stack

| Technology / package | Purpose |
|---|---|
| Node.js | Runtime |
| Express | HTTP server and REST APIs |
| Multer | Multipart file upload handling |
| `csv-parse` | Incremental CSV parsing |
| `csv-stringify` | CSV output generation |
| `uuid` or `crypto.randomUUID()` | Job identifiers |
| `morgan` or `pino` | HTTP / application logging |
| `helmet` | Basic HTTP security headers |
| `express-rate-limit` | Basic rate limiting (optional) |
| `nodemon` | Development restart |
| `autocannon` | HTTP load testing |
| Node.js built-ins | `cluster`, `os`, `fs`, `path`, `stream`, `stream/promises`, `process` |

Use a currently supported Node.js LTS release. Check package compatibility before installing. You do not need a database, Redis, Docker, or Nginx for the core sprint.

### Suggested installation

```bash
npm init -y

npm install express multer csv-parse csv-stringify helmet morgan

npm install -D nodemon autocannon
```

You may use Node's built-in `crypto.randomUUID()` and avoid an additional UUID dependency.

---

## 5. Architecture

### Initial single-machine architecture

```text
                         CLIENT
                           |
                           v
                    NODE CLUSTER
                           |
                    PRIMARY PROCESS
                    /      |      \
                   /       |       \
                  v        v        v
             WORKER 1  WORKER 2  WORKER 3
             Express   Express   Express
                \         |        /
                 \        |       /
                  HTTP APIs / Uploads
                           |
                           v
                    LOCAL FILE SYSTEM
                    /             \
              uploads/          processed/
                  |
                  v
             STREAM PIPELINE
       Read → Parse → Validate → Transform
                  → Analyze → Write
```

### Important architecture distinction

Cluster workers are separate operating-system processes. They do not share ordinary JavaScript variables or an in-memory `Map`.

For this sprint, choose one of these approaches and document it:

**Recommended simple approach:** The primary process owns the in-memory job registry and queue. Workers send job-related commands or status messages to the primary through IPC. The primary assigns jobs to available processing capacity. This is more involved, so implement it only after the streaming pipeline works.

**Acceptable MVP approach:** One worker accepts the upload and performs the processing, while the other workers serve other HTTP requests. Keep job ownership and status limitations explicit. Do not pretend the in-memory job registry is globally shared.

A later Redis/BullMQ version will provide shared job coordination across workers and containers.

### Stream pipeline

```text
Input CSV
   |
   v
fs.createReadStream()
   |
   v
CSV parser
   |
   v
Validation / normalization Transform
   |
   +---- valid rows ----> analytics Transform ----> CSV stringify
   |                                               |
   |                                               v
   |                                      fs.createWriteStream()
   |
   +---- invalid rows ----> counters / bounded error sample
```

Use `stream/promises` `pipeline()` so errors propagate and streams are cleaned up correctly. Be deliberate about where invalid records go; do not silently discard them.

---

## 6. API Specification

Use `/api` as the base prefix. Return consistent JSON responses and appropriate HTTP status codes.

### File and job APIs

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/files/upload` | Upload a CSV and create a job |
| `GET` | `/api/jobs` | List jobs, with pagination |
| `GET` | `/api/jobs/:id` | Get job details and progress |
| `POST` | `/api/jobs/:id/cancel` | Cancel a queued job |
| `GET` | `/api/jobs/:id/download` | Download completed output |

### Health APIs

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/health` | Overall health summary |
| `GET` | `/health/live` | Is this process alive? |
| `GET` | `/health/ready` | Can this process accept new requests? |
| `GET` | `/health/workers` | Worker status (from the primary or an appropriate status source) |
| `GET` | `/metrics` | Basic process metrics |

### Example upload response

```json
{
  "success": true,
  "message": "File accepted for processing",
  "job": {
    "id": "job-unique-id",
    "status": "queued",
    "originalName": "transactions.csv"
  }
}
```

### Example job response

```json
{
  "success": true,
  "job": {
    "id": "job-unique-id",
    "status": "processing",
    "totalRows": 100000,
    "processedRows": 45000,
    "validRows": 44800,
    "invalidRows": 200
  }
}
```

For the first version, `totalRows` can be unknown until processing finishes unless you deliberately count rows in a separate pass. Avoid reading the entire file just to calculate it.

### Suggested CSV input schema

```csv
transactionId,customerEmail,amount,currency
T001,alice@example.com,120.50,INR
T002,bob@example.com,250,INR
T003,invalid-email,not-a-number,INR
```

Validation rules:
- `transactionId` must be present.
- `customerEmail` must be a plausible non-empty email value.
- `amount` must be a finite number greater than or equal to zero.
- `currency` must be present.
- Normalize email to lowercase and trim whitespace.
- Keep valid and invalid record counts separately.

Do not claim that a simple email pattern proves an address exists. It only performs basic format validation.

---

## 7. Suggested Folder Structure

Build this structure gradually. It is a target structure, not a requirement to create every file on day one.

```text
streamforge/
├── src/
│   ├── app.js
│   ├── server.js
│   ├── cluster/
│   │   ├── primary.js
│   │   ├── worker.js
│   │   └── workerManager.js
│   ├── routes/
│   │   ├── file.routes.js
│   │   ├── job.routes.js
│   │   └── health.routes.js
│   ├── controllers/
│   │   ├── file.controller.js
│   │   ├── job.controller.js
│   │   └── health.controller.js
│   ├── services/
│   │   ├── file.service.js
│   │   └── job.service.js
│   ├── streams/
│   │   ├── validationTransform.js
│   │   ├── analyticsTransform.js
│   │   └── processCsv.js
│   ├── middleware/
│   │   ├── errorHandler.js
│   │   └── notFound.js
│   ├── config/
│   │   └── env.js
│   └── utils/
│       └── logger.js
├── uploads/
├── processed/
├── samples/
│   └── transactions.csv
├── tests/
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

### Suggested scripts

Adapt these to your actual entry points:

```json
{
  "scripts": {
    "dev": "nodemon src/server.js",
    "start": "node src/server.js",
    "start:cluster": "node src/cluster/primary.js"
  }
}
```

---

## 8. Five-Day Development Plan

The five-day plan is the recommended route. Each day should end with a working, testable milestone.

### Day 1 — API foundation and upload

**Objective:** A working Express API that accepts and safely stores CSV files.

Checklist:

- [ ] Create the project and initialize Git.
- [ ] Install the required packages.
- [ ] Create the Express app and server entry point.
- [ ] Add route, controller, and service separation.
- [ ] Add centralized 404 and error handling.
- [ ] Configure upload size and file-type limits.
- [ ] Create upload and processed directories.
- [ ] Implement `POST /api/files/upload`.
- [ ] Reject unsupported file types and oversized uploads.
- [ ] Generate a unique ID for each accepted upload.
- [ ] Test successful and failed uploads using Postman or curl.

**Day 1 deliverable:** Upload a CSV and receive a job ID. The file is stored safely.

### Day 2 — Streams and CSV processing

**Objective:** Process a large CSV incrementally.

Checklist:

- [ ] Learn/review Readable, Writable, and Transform streams.
- [ ] Build a CSV parsing pipeline.
- [ ] Build a validation and normalization Transform.
- [ ] Build an analytics Transform or equivalent streaming accumulator.
- [ ] Write valid records to an output file.
- [ ] Count invalid records and retain a bounded error sample.
- [ ] Use `pipeline()` and handle errors.
- [ ] Update job progress as records are processed.
- [ ] Implement completed and failed job states.
- [ ] Test with a generated large CSV.
- [ ] Compare memory use with a deliberately naive whole-file approach, if safe to do so.

**Day 2 deliverable:** A large CSV is parsed, validated, transformed, analyzed, and written without loading the whole file into memory.

### Day 3 — Job APIs and Cluster

**Objective:** Add job management and multiple HTTP worker processes.

Checklist:

- [ ] Implement `GET /api/jobs`.
- [ ] Implement `GET /api/jobs/:id`.
- [ ] Implement completed-file download.
- [ ] Implement cancellation for queued jobs.
- [ ] Create a Cluster primary entry point.
- [ ] Fork a configurable number of workers.
- [ ] Start the Express server inside each worker.
- [ ] Log worker online, listening, disconnect, and exit events.
- [ ] Add a worker restart policy with a restart limit or backoff.
- [ ] Add IPC messages for worker status.
- [ ] Test requests across multiple worker PIDs.

**Day 3 deliverable:** Multiple Node.js workers serve the API and job endpoints work within the chosen state-management design.

### Day 4 — Health checks, shutdown, and failure tests

**Objective:** Make the service observable and resilient to common process failures.

Checklist:

- [ ] Implement `/health/live`.
- [ ] Implement `/health/ready`.
- [ ] Implement `/health/workers`.
- [ ] Implement `/metrics` with PID, uptime, and memory data.
- [ ] Track readiness and shutdown state.
- [ ] Stop accepting new work during shutdown.
- [ ] Handle `SIGTERM` and `SIGINT`.
- [ ] Close HTTP servers gracefully.
- [ ] Decide what happens to active processing during shutdown.
- [ ] Test an unexpected worker exit.
- [ ] Test a worker restart.
- [ ] Test graceful shutdown.
- [ ] Verify health endpoint status codes and response bodies.

**Day 4 deliverable:** The application reports its health, handles worker failures, and shuts down deliberately.

### Day 5 — Integration, testing, and documentation

**Objective:** Validate the entire project and prepare it for the next infrastructure stage.

Checklist:

- [ ] Test the full upload-to-download workflow.
- [ ] Test malformed CSV records.
- [ ] Test empty and oversized files.
- [ ] Test multiple concurrent uploads.
- [ ] Test large-file processing while other API requests are sent.
- [ ] Run a load test with Autocannon.
- [ ] Record throughput, latency, and memory observations.
- [ ] Check for orphaned temporary files.
- [ ] Check error responses and logs.
- [ ] Document architecture and limitations.
- [ ] Add sample input and expected output.
- [ ] Create a clean Git commit and project README.

**Day 5 deliverable:** A working, tested, documented StreamForge MVP.

---

## 9. Today's Checklist — Day 1

Today's goal is **not** to finish the whole project. It is to establish a clean foundation and get the first upload API working.

### Step 1 — Project setup

- [ ] Create a folder named `streamforge`.
- [ ] Run `npm init -y`.
- [ ] Install Express, Multer, Helmet, Morgan, `csv-parse`, and `csv-stringify`.
- [ ] Install Nodemon and Autocannon as development dependencies.
- [ ] Initialize Git.
- [ ] Create `.gitignore`.
- [ ] Create `src/app.js` and `src/server.js`.
- [ ] Add a basic `GET /api` or `GET /health/live` route.

### Step 2 — Understand the request lifecycle

Before writing the upload controller, be able to explain:

- [ ] What happens when an HTTP request reaches Express?
- [ ] What is middleware?
- [ ] What is the difference between a route, controller, and service?
- [ ] How does Multer handle multipart uploads?
- [ ] Why should an upload have size and file-type limits?
- [ ] Why should the server not trust the original filename?

### Step 3 — Implement the upload API

- [ ] Configure Multer storage.
- [ ] Generate a safe unique filename.
- [ ] Set a maximum upload size.
- [ ] Restrict accepted file extensions and MIME types, while recognizing that MIME type alone is not secure content validation.
- [ ] Create `POST /api/files/upload`.
- [ ] Return a unique job ID and initial `queued` status.
- [ ] Handle missing files and rejected files.
- [ ] Test using Postman or curl.

### Step 4 — End-of-day verification

You are done for today when:

- [ ] The server starts reliably.
- [ ] A valid CSV can be uploaded.
- [ ] The file is stored in the intended directory.
- [ ] An upload response includes a job ID.
- [ ] Invalid file types are rejected.
- [ ] Oversized files are rejected.
- [ ] Errors return useful status codes and JSON.
- [ ] The code is committed to Git.

### Suggested time allocation

| Activity | Approximate time |
|---|---:|
| Project setup and dependencies | 30 minutes |
| Express structure and request lifecycle | 60 minutes |
| Multer and upload implementation | 90–120 minutes |
| Testing and debugging | 45–60 minutes |
| Review and Git commit | 20 minutes |

Use these times as a guide, not a deadline. If the upload API is not reliable, finish it before moving to streaming.

---

## 10. Test Plan

Use a small file first, then generate a larger file for performance testing.

### Functional tests
- Valid CSV upload.
- Missing file.
- Unsupported extension.
- Incorrect or misleading MIME type.
- File over the configured limit.
- Empty CSV.
- Malformed CSV.
- Missing required columns.
- Invalid amount.
- Invalid email format.
- Download before completion.
- Download after completion.
- Unknown job ID.
- Cancel queued job.
- Cancel an already completed job.

### Process tests
- Start one worker.
- Start multiple workers.
- Confirm requests are handled by more than one PID over multiple connections.
- Kill a worker and observe primary-process behavior.
- Confirm restart policy does not create an infinite crash loop.
- Send SIGTERM and observe graceful shutdown.
- Check whether the service becomes unready while shutting down.

### Streaming tests
- Process a generated large CSV.
- Confirm records are processed incrementally.
- Confirm errors reach the caller.
- Confirm output is not left in a falsely completed state after failure.
- Observe memory usage during processing.
- Confirm backpressure is respected by using stream pipelines rather than manually buffering all records.

### Load testing

Example:

```bash
npx autocannon -c 25 -d 20 http://localhost:3000/health/live
```

This sends concurrent requests to the liveness endpoint for 20 seconds. It is a basic load test, not proof of production readiness.

Do not begin by load-testing large file uploads. First verify correctness with small files, then increase concurrency and file size gradually.

---

## 11. Definition of Done

The core project is complete when all of the following are true:

- [ ] A client can upload a CSV through an API.
- [ ] The upload has size and type restrictions.
- [ ] The CSV is processed through a stream pipeline.
- [ ] Valid and invalid records are handled separately.
- [ ] A processed output file is generated.
- [ ] Job status and progress can be queried.
- [ ] A completed output can be downloaded.
- [ ] Multiple Cluster workers can serve HTTP requests.
- [ ] Worker exits are detected and handled.
- [ ] IPC is demonstrated for at least one useful status or coordination message.
- [ ] Liveness and readiness checks behave differently.
- [ ] SIGTERM triggers graceful shutdown.
- [ ] The project has been tested with large input and concurrent requests.
- [ ] Limitations and setup instructions are documented.

---

## 12. Important Engineering Constraints

1. **Streams are not automatically a job queue.** A stream pipeline processes data; a queue manages pending jobs and scheduling.
2. **Cluster does not share JavaScript memory.** A `Map` in one worker is not visible to another worker.
3. **Cluster is not a complete load-balancing strategy.** It distributes connections on one machine; Nginx or another proxy can distribute traffic across independent instances later.
4. **Avoid CPU-heavy synchronous work in HTTP workers.** It blocks that worker's event loop. Use a separate worker pool or dedicated processing process if CPU-intensive transformations become substantial.
5. **Local files are not shared across machines.** A multi-container or multi-host deployment will need shared/object storage or another file distribution strategy.
6. **Do not restart a worker endlessly.** Add restart limits and backoff.
7. **Do not claim a job is durable when it is only in memory.** Process crashes can lose job metadata and queued work.
8. **Do not claim a health endpoint proves the entire system is healthy.** Define exactly which dependencies and capabilities each check tests.
9. **Clean up partial output files after failed processing.** Do not expose incomplete results as completed reports.
10. **Do not use `readFile()` for the large-file processing path.** Use streams and test memory behavior.

---

## 13. What Comes After StreamForge?

Once the core MVP works, extend it in this order:

1. **MongoDB:** Persist users and job metadata.
2. **Redis + BullMQ:** Use a shared durable job queue and dedicated processing workers.
3. **Docker:** Containerize the API and worker services; use Docker Compose for local orchestration.
4. **Nginx:** Put a reverse proxy in front of multiple independent backend instances.
5. **Observability:** Add structured metrics, dashboards, tracing, and centralized logs.
6. **Reliability:** Add retries, idempotency, rate limits, and more complete integration tests.

This sequence will help you understand why each technology is being introduced rather than adding tools without a clear engineering problem.

---

## 14. Final Challenge

At the end of the project, demonstrate this scenario:

1. Start the primary process with multiple workers.
2. Upload a large CSV.
3. Start processing the file.
4. Send normal API requests while processing continues.
5. Observe job progress.
6. Kill one HTTP worker.
7. Observe the primary detect the exit and apply its restart policy.
8. Check readiness and worker health.
9. Send SIGTERM.
10. Confirm the application stops accepting new work and shuts down cleanly.
11. Restart the application and explain which information survived and which did not.

If you can demonstrate this and explain every component, you have achieved the main learning objective of StreamForge.

**Your next milestone:** Complete the Day 1 checklist. Do not start Cluster until your upload and streaming pipeline work correctly in a single-process application.

Happy building — make the system work, test how it fails, and understand why.
