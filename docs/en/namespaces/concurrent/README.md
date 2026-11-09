# Namespace `Concurrent`

> **Package:** `@litert/concurrent`
> **Import path:** `@litert/concurrent`
> **Source:** [packages/partials/concurrent/src/](https://github.com/litert/utils.js/blob/master/packages/partials/concurrent/src/)

The `Concurrent` namespace provides utilities for managing concurrent operations,
including single-flight call sharing, debouncing, rate limiting, circuit breaking, mutexes, and
fiber pools.

## Install

Use this namespace only:

```bash
npm i @litert/concurrent
```

Or install the full bundle:

```bash
npm i @litert/utils
```

And then import from it.

```ts
import * as LibUtils from '@litert/utils';
const mutex = new LibUtils.Concurrent.MemoryMutex();

// or
import { Concurrent as LibConcurrent } from '@litert/utils';
const mutex = new LibConcurrent.MemoryMutex();
```

---

## Errors

| Symbol | Description |
| --- | --- |
| [`E_CONCURRENCY_LIMITED`](Errors.md#e_concurrency_limited) | Thrown when a full runner cannot accept another waiting task |
| [`E_INVALID_CONCURRENT_RUNNER_INPUT`](Errors.md#e_invalid_concurrent_runner_input) | Thrown when a runner task is not a function |
| [`E_INVALID_CONCURRENT_RUNNER_OPTIONS`](Errors.md#e_invalid_concurrent_runner_options) | Thrown for invalid runner options |
| [`E_RATE_LIMITED`](Errors.md#e_rate_limited) | Thrown when a rate limiter blocks a call |
| [`E_BREAKER_OPENED`](Errors.md#e_breaker_opened) | Thrown when a circuit/manual breaker is open |
| [`E_LOCK_FAILED`](Errors.md#e_lock_failed) | Thrown when a mutex lock cannot be acquired |

---

## Typings

See [Typings.md](Typings.md) for shared interfaces used across multiple APIs.

| Name | Description |
| --- | --- |
| [`ICounter`](./Typings.md#icounter) | Generic counter interface used by `CountingRateLimiter` and `CircuitBreaker`. |
| [`ISimpleFn`](./Typings.md#isimplefn) | Type for a zero-parameter function. |
| [`IBreaker`](./Typings.md#ibreaker) | Interface implemented by all circuit breaker classes. |
| [`ISyncRateLimiter`](./Typings.md#isyncratelimiter) | Interface for synchronous rate limiters. |
| [`ISyncRateLimiterManager`](./Typings.md#isyncratelimitermanager) | Interface for managing per-key synchronous rate limiters. |
| [`IAsyncRateLimiter`](./Typings.md#iasyncratelimiter) | Interface for asynchronous rate limiters. |
| [`IAsyncRateLimiterManager`](./Typings.md#iasyncratelimitermanager) | Interface for managing per-key asynchronous rate limiters. |

Class-specific option and event interfaces are documented on each class's page.

---

## Classes

### Flow Control

| Class | Description |
| --- | --- |
| [`ConcurrentRunner`](./classes/ConcurrentRunner.md) | Limits concurrent asynchronous tasks; each completed task allows the next waiting task to start without waiting for a whole batch |
| [`SingleFlightController<T>`](./classes/SingleFlightController.md) | Shares an in-flight async execution among calls with the same ID |
| [~~`ThrottleController<T>`~~](./classes/ThrottleController.md) (Deprecated) | Deprecated compatibility subclass of `SingleFlightController` |
| [`DebounceController`](./classes/DebounceController.md) | Debounces a function call with optional max-delay cap |
| [`BatchBuffer<T>`](./classes/BatchBuffer.md) | Buffers items and delivers them in batches on timer or capacity |

`ConcurrentRunner` schedules tasks continuously rather than in batches. Its
concurrency limit can be understood as a number of independent logical workers:
each runs one asynchronous task at a time and takes the next waiting task in FIFO
order when its current task completes or fails, without waiting for the other
workers. This is a scheduling model; the runner does not create threads or execute
JavaScript callbacks in parallel. See its [execution model](./classes/ConcurrentRunner.md#execution-model)
for an illustration.

### Counters & Rate Limiters

| Class | Description |
| --- | --- |
| [`SlideWindowCounter`](./classes/SlideWindowCounter.md) | Sliding time-window counter divided into sub-windows |
| [`CountingRateLimiter`](./classes/CountingRateLimiter.md) | Sync rate limiter backed by any `ICounter` |
| [`TokenBucketRateLimiter`](./classes/TokenBucketRateLimiter.md) | Sync rate limiter using the token-bucket algorithm |
| [`LeakyBucketRateLimiter`](./classes/LeakyBucketRateLimiter.md) | Async rate limiter using the leaky-bucket algorithm |
| [`TokenBucketRateLimiterManager`](./classes/TokenBucketRateLimiterManager.md) | Per-key token-bucket manager |
| [`LeakyBucketRateLimiterManager`](./classes/LeakyBucketRateLimiterManager.md) | Per-key leaky-bucket manager |

### Synchronization

| Class | Description |
| --- | --- |
| [`MemoryMutex`](./classes/MemoryMutex.md) | In-memory mutex with optional reentrant support |
| [`FiberPool`](./classes/FiberPool.md) | Pool of `FiberController` workers for concurrent task execution |

### Circuit Breakers

| Class | Description |
| --- | --- |
| [`ManualBreaker`](./classes/ManualBreaker.md) | Manually controlled circuit breaker |
| [`CircuitBreaker`](./classes/CircuitBreaker.md) | Automatic circuit breaker with half-open recovery |
| [`ErrorRateCircuitBreakerCounter`](./classes/ErrorRateCircuitBreakerCounter.md) | Error-rate-based counter for `CircuitBreaker` (recommended) |
| ~~[`LegacyCircuitBreakerCounter`](./classes/LegacyCircuitBreakerCounter.md)~~ (⚠️Deprecated) | Failure-count-based counter for `CircuitBreaker` (backward-compatible) |
