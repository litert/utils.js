# LiteRT/Utils - Concurrent

[![Strict TypeScript Checked](https://badgen.net/badge/TS/Strict "Strict TypeScript Checked")](https://www.typescriptlang.org)
[![npm version](https://img.shields.io/npm/v/@litert/concurrent.svg?colorB=brightgreen)](https://www.npmjs.com/package/@litert/concurrent "Stable Version")
[![License](https://img.shields.io/npm/l/@litert/concurrent.svg?maxAge=2592000?style=plastic)](https://github.com/litert/utils.js/blob/master/LICENSE)
[![node](https://img.shields.io/node/v/@litert/concurrent.svg?colorB=brightgreen)](https://nodejs.org/dist/latest-v8.x/)
[![GitHub issues](https://img.shields.io/github/issues/litert/utils.js.svg)](https://github.com/litert/utils.js/issues)
[![GitHub Releases](https://img.shields.io/github/release/litert/utils.js.svg)](https://github.com/litert/utils.js/releases "Stable Release")

The utility functions/classes/constants about asynchronous operations for JavaScript/TypeScript.

## Requirement

- TypeScript v5.0.0 (or newer)
- Node.js v22.0.0 (or newer)

## Installation

```sh
npm i @litert/concurrent --save
```

## Usage

### ConcurrentRunner

The `ConcurrentRunner` class limits how many asynchronous tasks run at the same
time. Tasks wait in FIFO order when the runner is at full capacity.

Tasks run continuously rather than in batches. With `concurrency: 2`, for example,
tasks A and B can start together. When A finishes, the next waiting task C can
start while B is still running; C does not wait for both A and B to finish.

You can think of this as a configured number of independent logical workers, each
running one asynchronous task at a time and taking the next waiting task when
its current task completes or fails. These workers describe the scheduling
model: ConcurrentRunner does not create threads or execute JavaScript callbacks
in parallel. Asynchronous operations can overlap while JavaScript execution
continues on the calling thread.

This example downloads three CSV reports with at most two downloads in progress.
Replace `https://reports.example.com` with your reporting service's address.

```ts
import { ConcurrentRunner } from '@litert/concurrent';

const runner = new ConcurrentRunner({
    concurrency: 2,
    waitQueueDepth: 1,
});

const reports = await Promise.all(
    ['sales', 'inventory', 'orders'].map((name) => runner.run(async () => {
        const response = await fetch(`https://reports.example.com/${name}.csv`);

        if (!response.ok) {
            throw new Error(`Failed to download ${name}: HTTP ${response.status}`);
        }

        return response.text();
    }))
);

console.log(reports); // CSV contents in sales, inventory, orders order.
```

The third download waits until one of the first two finishes reading its response
body. `run()` forwards each task's result or error. When a task finishes, the next
waiting task can start.

Set `defaultWaitTimeoutMs`, or `waitTimeoutMs` for one `run()` call, to a positive
integer to limit queue waiting time in milliseconds, `ConcurrentRunner.NO_WAIT_TIMEOUT`
to wait indefinitely (the default), or `ConcurrentRunner.REJECT_ON_FULL` to reject
immediately when the runner is at full capacity. These options do not limit execution time.

`waitQueueDepth` limits the number of waiting tasks: `0` disallows queuing, while
`ConcurrentRunner.UNLIMITED_QUEUE_DEPTH` removes the queue-length limit (the default).
Tasks rejected because the runner or queue is full reject with `E_CONCURRENCY_LIMITED`.
You can change `concurrency`, `defaultWaitTimeoutMs`, and `waitQueueDepth` at runtime.
Use `runningTasks` and `pendingTasks` to inspect the number of running and waiting tasks.

### DebounceController

The `DebounceController` class can be used to debounce function calls, to reduce
the number of times a function is called in a short period of time.

```ts
import { DebounceController } from '@litert/concurrent';

const controller = new DebounceController({
    function: () => {
        console.log('Called!');
    },
    delayMs: 1000,
});

controller.schedule();
controller.schedule();
controller.schedule();
controller.schedule();
```

After 1000ms, the function will be called only once.

Set `maxDelayMs` to bound how long a pending cycle can be postponed. When
`maxDelayMs` equals `delayMs`, continuous scheduling produces trailing-edge
throttling. See the [DebounceController reference](https://litert.org/projects/utils.js/en/api/namespaces/concurrent/classes/DebounceController.html).

### SingleFlightController

The `SingleFlightController` class shares an in-flight asynchronous execution
among calls with the same ID. Once the execution settles, the next call starts a
new one. Pass `null` as the ID maker to share one execution across all arguments.

```ts
import NodeTimers from 'node:timers/promises';
import { SingleFlightController } from '@litert/concurrent';

const controller = new SingleFlightController(
    async (ms: number, v: string): Promise<string> => {
        await NodeTimers.setTimeout(ms);
        return v;
    },
    null,
);

console.log(await Promise.all([
    controller.call(2000, 'A'),
    controller.call(1000, 'B'),
    controller.call(1000, 'C'),
]));
```

After 2000ms, the console will print ['A', 'A', 'A'].

`ThrottleController` remains available as a deprecated compatibility subclass.
See the [SingleFlightController reference](https://litert.org/projects/utils.js/en/api/namespaces/concurrent/classes/SingleFlightController.html).

### ManualBreaker

The `ManualBreaker` class can be used to control the flow of function calls,
by manually open or close the breaker.

```ts
import { ManualBreaker } from '@litert/concurrent';

const breaker = new ManualBreaker();

breaker.call(() => {
    console.log('This will be called.');
});

breaker.open();

try {
    breaker.call(() => {
        console.log('This will not be called.');
    });
}
catch (err) {
    console.error('Breaker is opened, cannot call the function.');
}
```

### CircuitBreaker

The `CircuitBreaker` class can be used to control the flow of function calls,
by automatically opening or closing the breaker based on the success or failure of the function calls.

Failure counting is delegated to an `ICircuitBreakerCounter` implementation.
Two built-in counters are provided:

- `ErrorRateCircuitBreakerCounter` — triggers based on error rate (recommended).
- `LegacyCircuitBreakerCounter` — triggers based on absolute failure count (backward-compatible).

```ts
import { CircuitBreaker, ErrorRateCircuitBreakerCounter } from '@litert/concurrent';

const breaker = new CircuitBreaker({
    requestCounter: new ErrorRateCircuitBreakerCounter({
        errorRateThreshold: 0.5,  // Open when error rate >= 50%
        minRequest: 10,           // Require at least 10 requests
    }),
    cooldownTimeMs: 30000,
    warmupThreshold: 2,
});

breaker.call(() => {
    console.log('This will be called.');
});
```

### SlideWindowCounter

The `SlideWindowCounter` class can be used to count the number of events in a sliding window.

```ts
import { SlideWindowCounter } from '@litert/concurrent';

const counter = new SlideWindowCounter({
    windowSizeMs: 1000,
    windowQty: 10,
});

counter.count();
```

### CountingRateLimiter

The `CountingRateLimiter` class can be used to limit the rate of function calls,
with a counter.

```ts
import { CountingRateLimiter } from '@litert/concurrent';
import { SlideWindowCounter } from '@litert/concurrent';

const limiter = new CountingRateLimiter({
    limits: 5,
    counter: new SlideWindowCounter({
        windowSizeMs: 1000,
        windowQty: 10,
    }),
});

for (let i = 0; i < 5; ++i) {
    limiter.challenge();
}

limiter.challenge(); // This will throw an error, because the limit is reached.
```

### TokenBucketRateLimiter

The `TokenBucketRateLimiter` class can be used to limit the rate of function calls,
with a token bucket algorithm.

```ts
import { TokenBucketRateLimiter } from '@litert/concurrent';

const limiter = new TokenBucketRateLimiter({
    capacity: 5,
    refillIntervalMs: 1000,
});

for (let i = 0; i < 5; ++i) {
    limiter.challenge();
}

limiter.call(() => { return; }); // This will throw an error, because the bucket is empty.
```

### LeakyBucketRateLimiter

The `LeakyBucketRateLimiter` class can be used to limit the rate of function calls,
with a leaky bucket algorithm.

```ts
import { LeakyBucketRateLimiter } from '@litert/concurrent';

const limiter = new LeakyBucketRateLimiter({
    leakIntervalMs: 200,
    capacity: 5,
});

await Promise.allSettled([
    limiter.call(() => { console.log('A'); }), // This will be executed immediately.
    limiter.call(() => { console.log('B'); }), // This will be executed after 200ms.
    limiter.call(() => { console.log('C'); }), // This will be executed after 400ms.
    limiter.call(() => { console.log('D'); }), // This will be executed after 600ms.
    limiter.call(() => { console.log('E'); }), // This will be executed after 800ms.
    limiter.call(() => { console.log('F'); }), // This will throw an error, because the bucket is full.
]);

```

## MemoryMutex

The `MemoryMutex` class can be used to create a mutex lock in memory.

```ts
import { MemoryMutex } from '@litert/concurrent';

const mutex = new MemoryMutex();

if (!mutex.lock()) {
    throw new Error('Failed to acquire the mutex lock.');
}

try {
    // do something protected by the mutex
}
finally {
    mutex.unlock();
}
```

### BatchBuffer

The batch buffer is a buffer that stores the batch of data in an array,
and passes the buffered batch data to the target function callback once the buffer
is full, or the timeout is reached since the last data was saved to the buffer.

> For example, this class is especially useful when you receive data one by one,
> but you don't want to process them one by one, instead, you want to process them in batch.
> In this case, you can use this class to buffer the data, and process them in batch
> when the buffer is full or the timeout is reached.

```ts
import { BatchBuffer } from '@litert/concurrent';

const buffer = new BatchBuffer({
    'delayMs': 1000,
    'maxSize': 5,
    'callback': (items) => { console.log(items); },
});

buffer.push(1); // Not full yet, do nothing.
buffer.push(2); // Not full yet, do nothing.
buffer.push([3, 4, 5]); // Full now, pass the data [1, 2, 3, 4, 5] to the callback function immediately.

buffer.push(6); // Not full yet, do nothing.
await sleep(1000); // Wait for 1 second.

// The callback function will be called with [6] since the timeout is reached.
```

## Documentation

- [en-US](https://litert.org/projects/utils.js/en/api/namespaces/concurrent/)

## License

This library is published under [Apache-2.0](https://github.com/litert/utils.js/blob/master/LICENSE) license.

## AI Disclaimer

This project may use AI tools to assist in documentation writing and inspiration for unit test cases, but all code is written and reviewed by human developers.
