# Health Module — StreamForge

## 1. Overview

The Health Module provides information about the health and runtime condition of the StreamForge backend application.

It collects system-level and application-level metrics using Node.js built-in modules and Mongoose.

The module is designed to help developers and monitoring systems understand:

- Whether the application is running
- Whether the MongoDB connection is available
- Whether cluster workers are alive
- How much memory the Node.js process is using
- How much memory is available on the host system
- Basic CPU and operating system information

The health module currently provides **live health information**. It does not store health snapshots in MongoDB.

## 2. Technologies Used

| Technology | Purpose |
|---|---|
| Node.js `os` module | System memory, CPU, platform, and system uptime |
| Node.js `process` object | Process uptime and memory usage |
| Node.js `cluster` module | Worker status information |
| Mongoose | MongoDB connection status |

All these dependencies are available through the existing Node.js application.

## 3. Module Structure

```text
health/
├── health.router.js
└── health.controller.js
```

### health.controller.js

Responsible for collecting system information, evaluating the health status, and returning the health object.

### health.router.js

Responsible for defining the health endpoint and connecting the HTTP request to the controller.

The health module does not require a Mongoose model because it returns runtime information rather than storing health records.

## 4. Health Metrics

### 4.1 Application Status

The overall application status can be:

| Status | Meaning |
|---|---|
| `healthy` | The application and its checked dependencies are functioning normally |
| `degraded` | The application is running, but one or more conditions require attention |
| `unhealthy` | A critical dependency is unavailable |

The current implementation evaluates the MongoDB connection state.

- MongoDB disconnected → `unhealthy`
- MongoDB connecting or disconnecting → `degraded`
- MongoDB connected → `healthy`

This is the initial health evaluation policy. Additional checks can be introduced as the application grows.

### 4.2 Process Uptime

```js
process.uptime()
```

Returns the number of seconds the current Node.js process has been running.

This value resets when the process restarts.

### 4.3 System Uptime

```js
os.uptime()
```

Returns the number of seconds the operating system has been running.

Unlike process uptime, this value does not reset when only the Node.js application restarts.

### 4.4 Process Memory Usage

The module uses:

```js
process.memoryUsage()
```

The following metrics are collected:

| Metric | Description |
|---|---|
| `heapUsed` | Memory currently used by JavaScript objects |
| `heapTotal` | Memory allocated for the JavaScript heap |
| `rss` | Resident memory used by the Node.js process |

Memory values are converted from bytes to megabytes (MB).

Conversion formula:

```js
bytes / 1024 / 1024
```

### 4.5 System Memory

The module uses:

```js
os.totalmem()
os.freemem()
```

| Metric | Description |
|---|---|
| `total` | Total physical memory detected by the operating system |
| `free` | Available free memory reported by the operating system |
| `used` | Total memory minus free memory |

These values represent system memory, not memory used exclusively by the Node.js process.

### 4.6 Database Status

The module reads:

```js
mongoose.connection.readyState
```

Mongoose connection states:

| Value | State |
|---|---|
| `0` | Disconnected |
| `1` | Connected |
| `2` | Connecting |
| `3` | Disconnecting |

The controller converts these numeric states into readable strings.

### 4.7 Worker Status

The module uses:

```js
cluster.workers
```

The worker collection is an object, so it is converted into an array using:

```js
Object.values(cluster.workers || {})
```

Each worker is represented by:

```js
{
    workerId: worker.id,
    status: worker.isDead() ? "dead" : "alive"
}
```

Worker information is collected only by the primary process.

A worker process returns an empty worker list because it does not manage the cluster.

**Important:** `worker.isDead()` checks whether the worker has exited. It does not verify whether the worker is responsive or capable of processing requests.

### 4.8 CPU and Operating System Information

The module collects:

| Metric | Description |
|---|---|
| `architecture` | CPU architecture |
| `platform` | Operating system platform |
| `cores` | Number of CPU cores detected |
| `loadAverage` | System load averages for 1, 5, and 15 minutes |

Load averages are not CPU utilization percentages. They represent the average system load.

On Windows, `os.loadavg()` returns zero values.

### 4.9 Health Check Timestamp

```js
new Date()
```

The `checkedAt` property represents the time at which the health information was collected.

## 5. Example Health Response

The following is an illustrative response. Actual values depend on the running system.

```json
{
  "status": "healthy",
  "uptime": 3600,
  "systemUptime": 86400,
  "memoryUsage": {
    "heapUsed": 45.72,
    "heapTotal": 64.00,
    "rss": 82.35,
    "unit": "MB"
  },
  "systemMemory": {
    "total": 16384,
    "free": 6144,
    "used": 10240,
    "unit": "MB"
  },
  "databaseStatus": "connected",
  "workerStatus": [
    {
      "workerId": 1,
      "status": "alive"
    },
    {
      "workerId": 2,
      "status": "alive"
    }
  ],
  "cpu": {
    "architecture": "arm64",
    "platform": "darwin",
    "cores": 8,
    "loadAverage": [1.2, 1.0, 0.8]
  },
  "checkedAt": "2026-11-27T12:00:00.000Z"
}
```

## 6. Controller Responsibilities

The health controller follows three main steps:

### Step 1: Collect

Collect runtime information from Node.js, the operating system, MongoDB, and the cluster.

### Step 2: Interpret

Convert raw values into readable states such as:

- `connected`
- `disconnected`
- `alive`
- `dead`

### Step 3: Evaluate and Return

Combine the collected information into an overall health status and return the health object.

The controller does not directly manage database connections, restart workers, or perform deployment operations.

## 7. Error Handling and HTTP Status

The health endpoint should return:

- `200 OK` when the application is healthy or degraded and can still serve requests.
- `503 Service Unavailable` when the application is unhealthy because a critical dependency is unavailable.

The exact HTTP status policy should be implemented in the route or HTTP controller layer.

## 8. Limitations

The current health module is an initial implementation and has the following limitations:

1. Worker status only indicates whether a worker process is alive.
2. Worker responsiveness is not checked.
3. Memory thresholds are not yet evaluated.
4. CPU load thresholds are not yet evaluated.
5. Health snapshots are not persisted.
6. The health endpoint does not automatically restart failed workers.
7. The reported process memory belongs to the process executing the health controller.

In a clustered application, each worker is a separate Node.js process. The primary process and individual workers have separate process memory usage.

## 9. Future Improvements

Possible improvements include:

- Worker heartbeat and responsiveness checks
- Memory usage thresholds
- CPU load evaluation
- MongoDB ping or readiness checks
- Graceful shutdown status
- Request latency metrics
- Historical health monitoring
- Integration with Docker health checks
- Integration with Nginx or an external load balancer

## 10. Summary

The Health Module provides a centralized way to inspect the runtime condition of the StreamForge backend.

It uses Node.js built-in modules and Mongoose to collect system and application metrics, evaluate basic health conditions, and return a structured health response.

The module is intentionally kept lightweight so it can be extended as StreamForge evolves into a more complete backend application.
