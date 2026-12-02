# StreamForge — File Module (Continuation Context)

## 1. Project Context

StreamForge is a Node.js backend engineering project designed to practice and combine:

- Node.js Streams and backpressure
- Express REST APIs
- MongoDB and Mongoose
- Node.js Cluster
- Worker management and IPC
- Health checking and graceful shutdown
- Large CSV file processing

The project is being built as a **modular monolith**. We are not jumping into microservices, Docker, or Nginx until the core application is working.

The existing `/health` module has already been implemented.

## 2. Current Project Structure

```text
StreamForge/
├── Packages.md
├── Readme.md
├── StreamForge_README.md
├── package.json
├── package-lock.json
├── app.js
├── public/
└── src/
    ├── demo.js
    └── modules/
        ├── config/
        │   └── db.js
        ├── health/
        │   ├── health.controller.js
        │   ├── health.md
        │   ├── health.model.js
        │   ├── health.router.js
        │   └── health.service.js
        ├── middleware/
        ├── server.js
        ├── stream/
        ├── user/
        └── workers/
```

We will continue using this structure. No need to rebuild the project.

## 3. Current Development Phase

We are now starting the **File Module**.

The File Module is responsible for accepting uploaded CSV files and storing their metadata in MongoDB.

It does not process the CSV contents yet. CSV processing will be implemented later using Node.js Streams.

## 4. File Module Responsibilities

The File Module should:

1. Accept a CSV file through an API.
2. Validate the uploaded file.
3. Store the file on the local filesystem.
4. Store its metadata in MongoDB.
5. Return a response containing the file ID and metadata.
6. Handle upload errors safely.

The actual CSV parsing, validation of individual rows, and analytics will come later.

## 5. Planned File Module Structure

```text
src/modules/
└── file/
    ├── file.router.js
    ├── file.controller.js
    ├── file.service.js
    └── file.model.js
```

Responsibilities:

### file.router.js
- Define file-related API routes.
- Connect routes to controller functions.
- Apply upload middleware.

### file.controller.js
- Handle HTTP request and response.
- Read uploaded file information from the request.
- Call the service layer.
- Return appropriate HTTP status codes.

### file.service.js
- Implement file-related business logic.
- Prepare metadata.
- Save metadata through the Mongoose model.
- Handle cleanup if metadata persistence fails after the file is saved.

### file.model.js
- Define the Mongoose schema for uploaded file metadata.

## 6. Planned File Metadata

Initial schema fields:

```js
const fileSchema = new mongoose.Schema({
    originalName: {
        type: String,
        required: true
    },

    storedName: {
        type: String,
        required: true,
        unique: true
    },

    filePath: {
        type: String,
        required: true
    },

    fileSize: {
        type: Number,
        required: true
    },

    mimeType: {
        type: String,
        required: true
    },

    status: {
        type: String,
        enum: ["uploaded", "processing", "processed", "failed"],
        default: "uploaded"
    },

    uploadedAt: {
        type: Date,
        default: Date.now
    }
});
```

We will review and improve this schema while implementing it. Do not store the entire CSV file inside MongoDB. Store the actual file on disk and keep only its metadata in MongoDB.

## 7. Upload API

Initial endpoint:

```http
POST /api/files/upload
```

Expected behavior:

- Accept a multipart/form-data request.
- Receive one CSV file.
- Validate the file type and size.
- Save the file inside the project's uploads directory.
- Save metadata in MongoDB.
- Return the uploaded file's ID and details.

Example successful response:

```json
{
    "success": true,
    "message": "File uploaded successfully",
    "data": {
        "fileId": "mongo-document-id",
        "originalName": "transactions.csv",
        "fileSize": 102400,
        "status": "uploaded"
    }
}
```

This response is an example of the expected structure, not the final implementation.

## 8. Upload Storage

For the initial MVP, use local filesystem storage.

Planned directories:

```text
StreamForge/
├── uploads/
└── processed/
```

- `uploads/` stores original uploaded CSV files.
- `processed/` will store processed output files later.

These directories should be added to `.gitignore`.

Later, we can replace local storage with object storage if needed.

## 9. Packages

Likely packages for this phase:

```bash
npm install multer
```

Already planned or used in the project:

- Express
- Mongoose
- dotenv
- helmet
- morgan

Use Node.js built-in modules such as `fs`, `path`, and `crypto` where appropriate.

## 10. Implementation Order

We will implement the File Module in this order:

1. Review MongoDB connection setup in `config/db.js`.
2. Confirm the application connects to MongoDB correctly.
3. Create the File Mongoose model.
4. Configure Multer upload middleware.
5. Create the File service.
6. Create the File controller.
7. Create the File router.
8. Mount the router in the Express application.
9. Test the upload endpoint using Postman or another API client.
10. Test error cases and file cleanup.

We will build each part step by step and understand why it is needed.

## 11. Important Engineering Requirements

- Never trust the original filename supplied by the client.
- Generate a unique stored filename.
- Validate file size and allowed file type.
- Do not rely only on the file extension for validation.
- Do not load the entire CSV into memory.
- Do not store the file contents in MongoDB.
- If MongoDB metadata creation fails after the file is saved, clean up the uploaded file.
- Keep controllers focused on HTTP handling.
- Keep business logic in the service layer.
- Use environment variables for configuration.
- Handle errors through the project's error-handling middleware.

## 12. What Comes After the File Module?

After successful file uploads, we will implement:

### Stream Module
- Read uploaded CSV files using streams.
- Parse CSV rows.
- Validate and normalize records.
- Calculate analytics.
- Write processed output.
- Handle backpressure and stream errors.

### Job Module
- Create processing jobs.
- Track job status and progress.
- Connect uploaded files to jobs.
- Support job retrieval and cancellation.

### Cluster and Worker System
- Run multiple HTTP workers.
- Use MongoDB to coordinate shared job state.
- Let workers claim jobs safely.
- Handle worker crashes and graceful shutdown.

## 13. Next Session Starting Point

Start by saying:

**"Bro, let's continue StreamForge. We are starting the File Module. First review my current MongoDB connection and then teach me how to implement file.model.js."**

We will continue from the current project state instead of recreating the project or jumping ahead to the Stream Module.
