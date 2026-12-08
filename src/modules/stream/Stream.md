# Stream Module

## 1. Overview

The Stream Module is responsible for processing CSV files using Node.js streams.

It reads CSV files incrementally, parses records into JavaScript objects, validates and normalizes the records, tracks processing statistics, and writes the processed data into an NDJSON file.

The module uses Node.js Readable, Transform, and Writable streams, connected through the `pipeline()` API.

## 2. Architecture

The processing flow is:

`csvProcessor.js → csvParser.js → csvTransform.js → csvWriter.js`

### File responsibilities

| File | Responsibility |
|---|---|
| `csvProcessor.js` | Orchestrates the complete streaming pipeline |
| `csvParser.js` | Parses CSV rows into JavaScript objects |
| `csvTransform.js` | Validates, normalizes, and tracks statistics |
| `csvWriter.js` | Writes processed records into an NDJSON file |

## 3. Pipeline implementation

The central pipeline is implemented in `csvProcessor.js`.

It connects four stages:

1. Readable stream – reads the source CSV file.
2. CSV parser – converts CSV rows into JavaScript objects.
3. Transform stream – validates and normalizes each record.
4. Writable stream – writes the processed records to the output file.

The `pipeline()` function coordinates these streams and handles stream errors.

## 4. Data transformation

The core business logic is implemented in `csvTransform.js`.

For every incoming record, the Transform stream:

- Increments the total record count.
- Validates the age field.
- Validates and normalizes the email field.
- Updates valid and invalid record counters.
- Converts invalid field values to `null`.
- Serializes the processed record into JSON.
- Appends a newline to produce NDJSON output.

## 5. Processing statistics

The module tracks:

- `totalRecords`
- `validRecords`
- `invalidRecords`
- `invalidEmails`
- `invalidAges`

Statistics are available through the Transform stream after the pipeline completes successfully.

## 6. Error handling

The module uses Node.js `pipeline()` to coordinate stream errors.

Errors from the Readable, Transform, parser, or Writable stages are reported through the pipeline callback.

Examples include:

- `ENOENT`: File or directory does not exist.
- `EACCES`: Permission denied.
- `ENOSPC`: Insufficient disk space.

## 7. Memory efficiency

The module processes records incrementally instead of loading the entire CSV file into memory.

Node.js stream backpressure helps coordinate the flow of data between pipeline stages.

A test with 500,000 records completed successfully, with approximately 4.14 MB of JavaScript heap usage and 45.09 MB RSS in one observed run. Processing time was approximately 1.08 seconds on the test machine.

These measurements are specific to that test environment and are not production performance guarantees.

## 8. Testing

The module was tested with:

- Valid CSV records.
- Invalid email addresses.
- Invalid age values.
- Missing input files.
- A large CSV containing 500,000 records.

The generated output uses NDJSON format, with one JSON object per line.
