# Class: `ConcurrentRunner`

> **Package:** `@litert/concurrent`
> **Import paths:** `@litert/concurrent`, `@litert/concurrent/class/ConcurrentRunner`
> **Source:** [ConcurrentRunner.ts](https://github.com/litert/utils.js/blob/master/packages/partials/concurrent/src/Classes/ConcurrentRunner/ConcurrentRunner.ts)

[TOC]

Runs asynchronous tasks with an adjustable concurrency limit. Tasks that cannot start
immediately wait in FIFO order, subject to their wait timeout and abort signal.

Tasks run continuously rather than in batches: whenever a task completes or
fails, the next waiting task can start without waiting for other running tasks
to finish, provided the concurrency limit allows it.

## Execution Model

Think of the concurrency limit as a number of independent logical workers.
Each worker runs one asynchronous task at a time. When that task's promise
settles, the worker takes the next waiting task in FIFO order, independently
of the other workers. There is no synchronization between batches of tasks.

For example, with `concurrency: 2`, tasks A and B start first. If A finishes
while B is still running, task C starts next and can even finish before B:

```mermaid
sequenceDiagram
    participant Q as FIFO queue
    participant W1 as Logical worker 1
    participant W2 as Logical worker 2
    Q->>W1: Start task A
    activate W1
    Q->>W2: Start task B
    activate W2
    W1-->>Q: Task A completes
    deactivate W1
    Q->>W1: Start task C
    activate W1
    Note over W1,W2: Task C runs while task B is still in progress
    W1-->>Q: Task C completes
    deactivate W1
    W2-->>Q: Task B completes
    deactivate W2
```

Logical workers describe scheduling, not actual threads or persistent worker
objects. ConcurrentRunner calls task functions on the calling JavaScript thread;
it does not create threads or execute JavaScript callbacks in parallel.
Asynchronous operations, such as network requests, can overlap while their
callbacks run on that thread. Synchronous CPU-intensive work still blocks that
thread. A task counts toward the concurrency limit until its returned promise
settles, so that promise must cover all work the runner should manage.

## Constructor

```ts
new ConcurrentRunner(options: IConcurrentRunnerOptions)
```

`concurrency` is required and must be a positive safe integer. Invalid options
throw [`E_INVALID_CONCURRENT_RUNNER_OPTIONS`](../Errors.md#e_invalid_concurrent_runner_options).

## Properties

### `waitQueueDepth`

```ts
waitQueueDepth: number;
```

The maximum number of tasks that may wait in the queue. It defaults to
`ConcurrentRunner.UNLIMITED_QUEUE_DEPTH` (`Infinity`), meaning no queue-length limit. Otherwise,
it must be a nonnegative safe integer. When set to `0`, a task may still start
immediately if the runner is below its concurrency limit, but cannot wait when it is full.

Changing this value affects subsequent queue admissions. Decreasing it does not
cancel or reorder tasks already waiting. Assigning an invalid value synchronously
throws [`E_INVALID_CONCURRENT_RUNNER_OPTIONS`](../Errors.md#e_invalid_concurrent_runner_options)
and preserves the previous value.

### `concurrency`

```ts
concurrency: number;
```

The maximum concurrency, a positive safe integer. Increasing the limit lets
more waiting tasks start in FIFO order; their callbacks resume in a microtask.
Decreasing it does not cancel running tasks or stop tasks already selected to
run next, so `runningTasks` can temporarily exceed the new limit. Further tasks
remain queued until the runner is below the concurrency limit.

Setting an invalid value synchronously throws
[`E_INVALID_CONCURRENT_RUNNER_OPTIONS`](../Errors.md#e_invalid_concurrent_runner_options) and preserves the
previous value.

### `defaultWaitTimeoutMs`

```ts
defaultWaitTimeoutMs: number;
```

The default wait for future `run()` calls. Accepts a positive integer from
`1` through `0x7FFFFFFF`, `ConcurrentRunner.NO_WAIT_TIMEOUT` (`Infinity`), or
`ConcurrentRunner.REJECT_ON_FULL` (`NaN`). Zero and `undefined` are invalid.
Changes do not affect calls already waiting in the queue. Setting an invalid
value synchronously throws [`E_INVALID_CONCURRENT_RUNNER_OPTIONS`](../Errors.md#e_invalid_concurrent_runner_options)
and preserves the previous value.

### `runningTasks`

```ts
readonly runningTasks: number;
```

The number of task callbacks that have started and whose promises have not yet
settled. Waiting tasks and tasks selected to run whose callbacks have not yet
started are excluded.

### `pendingTasks`

```ts
readonly pendingTasks: number;
```

The number of tasks still waiting in the queue to start. A task that has
already been selected to run next is excluded, even if its callback has not started.

## Methods

### `run(task, options?)`

```ts
run<TResult>(task: IConcurrentTask<TResult>, options?: IConcurrentRunOptions): Promise<TResult>
```

Starts `task` immediately when below the concurrency limit; otherwise waits in FIFO
order. The returned promise settles with the task's result or rejection. A
synchronous exception thrown by the callback also rejects the returned promise.
The wait timeout applies only until the task starts.

A signal that is already aborted or aborts while waiting prevents the task
from starting and rejects with [`E_ABORTED`](../../async/Errors.md#e_aborted).
The original signal is passed to the callback as `ctx.signal`, or is undefined
when omitted. After the task starts, it must handle the signal itself. The
runner waits for the task to settle and counts it toward the concurrency limit until then,
including when the task ignores cancellation.

When the runner is at full capacity and the effective wait timeout is `ConcurrentRunner.REJECT_ON_FULL`, the call
rejects immediately with [`E_CONCURRENCY_LIMITED`](../Errors.md#e_concurrency_limited).
When the runner is full and the queue already contains `waitQueueDepth` tasks,
the call rejects with [`E_CONCURRENCY_LIMITED`](../Errors.md#e_concurrency_limited).
`ConcurrentRunner.NO_WAIT_TIMEOUT` removes the time limit only; it does not bypass
`waitQueueDepth`. An expired wait rejects with [`E_TIMEOUT`](../../async/Errors.md#e_timeout).
An invalid task rejects with [`E_INVALID_CONCURRENT_RUNNER_INPUT`](../Errors.md#e_invalid_concurrent_runner_input); invalid run options reject with [`E_INVALID_CONCURRENT_RUNNER_OPTIONS`](../Errors.md#e_invalid_concurrent_runner_options).

## Static Properties

### `UNLIMITED_QUEUE_DEPTH`

`ConcurrentRunner.UNLIMITED_QUEUE_DEPTH` is `Infinity`. Set `waitQueueDepth`
to this value to allow an unlimited number of waiting tasks; it is the default.

### `NO_WAIT_TIMEOUT`

`ConcurrentRunner.NO_WAIT_TIMEOUT` is `Infinity`. Use it for either
`defaultWaitTimeoutMs` or `waitTimeoutMs` to wait without a time limit. An
abort signal can still cancel the wait, and `waitQueueDepth` still applies.

### `REJECT_ON_FULL`

`ConcurrentRunner.REJECT_ON_FULL` is `NaN`. Use it for either wait timeout
option to reject immediately when the runner is at full capacity. Use `Number.isNaN()`
to check this value.

```ts
import { ConcurrentRunner } from '@litert/concurrent/class/ConcurrentRunner';

const waitTimeoutMs = ConcurrentRunner.REJECT_ON_FULL;
```

## Scoped Types

These types are available from `@litert/concurrent`, the class subpath, and
the bundle's `Concurrent` namespace.

```ts
import { ConcurrentRunner } from '@litert/concurrent';
import type {
    IConcurrentRunnerOptions,
    IConcurrentRunOptions,
    IConcurrentRunnerTaskContext,
    IConcurrentTask,
} from '@litert/concurrent';

interface IConcurrentRunnerOptions {
    concurrency: number;
    waitQueueDepth?: number;
    defaultWaitTimeoutMs?: number;
}

interface IConcurrentRunOptions {
    waitTimeoutMs?: number;
    signal?: AbortSignal;
}

interface IConcurrentRunnerTaskContext {
    readonly signal?: AbortSignal;
}

type IConcurrentTask<TResult> = (ctx: IConcurrentRunnerTaskContext) => Promise<TResult>;
```

`defaultWaitTimeoutMs` defaults to `ConcurrentRunner.NO_WAIT_TIMEOUT` (`Infinity`).
`waitTimeoutMs` overrides it when provided; `undefined` inherits the default.
Both accept a positive integer from `1` through `0x7FFFFFFF`,
`ConcurrentRunner.NO_WAIT_TIMEOUT` (`Infinity`), or
`ConcurrentRunner.REJECT_ON_FULL` (`NaN`). Zero is invalid. Infinite waiting
time does not remove the queue-depth limit.

## Example

Download three CSV reports with at most two downloads in progress. Replace
`https://reports.example.com` with your reporting service's address. The third
download waits until one of the first two finishes reading its response body.

```ts
import { ConcurrentRunner } from '@litert/concurrent';

const runner = new ConcurrentRunner({ 'concurrency': 2, 'waitQueueDepth': 1 });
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
