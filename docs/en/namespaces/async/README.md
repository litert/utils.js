# Namespace `Async`

Utilities for typed event dispatch and Promise event waiting, timeouts, abortable
operations, automatic retry, structured concurrency, and background tasks.

[TOC]

## Install

Use this namespace only:

```bash
npm i @litert/utils-async
```

Or install the full bundle:

```bash
npm i @litert/utils
```

And then import from it.

```ts
import * as LibUtils from '@litert/utils';
LibUtils.Async.autoRetry(...);

// or
import { Async as LibAsync } from '@litert/utils';
LibAsync.autoRetry(...);
```

## Exports

### Classes

| Name | Description |
|------|-------------|
| [`AbortTimeoutController`](./classes/AbortTimeoutController.md) | An `AbortController` that automatically fires after a configurable timeout. |
| [`PromiseController<T>`](./classes/PromiseController.md) | Decouples a Promise's `resolve`/`reject` functions from the promise itself. |
| [`FiberController<T>`](./classes/FiberController.md) | Controls an async fiber lifecycle: run, sleep, resume, and abort. |
| [`BackgroundRunner`](./classes/BackgroundRunner.md) | Runs async callbacks in the background without blocking the calling fiber. |
| [`EventEmitter<T>`](./classes/EventEmitter.md) | Publishes typed events synchronously, with ordered callbacks and one-time subscriptions. |

### Functions

| Name | Description |
|------|-------------|
| [`sleep`](./functions/sleep.md) | Delays for the given number of milliseconds, optionally abortable. |
| [`sleepUntil`](./functions/sleepUntil.md) | Waits until an absolute millisecond timestamp, optionally abortable. |
| [`once`](./functions/once.md) | Waits for one emitter or EventTarget event, with typed argument tuples and optional cancellation. |
| [`withTimeout`](./functions/withTimeout.md) | Wraps a Promise or async function with a timeout. |
| [`withAbortSignal`](./functions/withAbortSignal.md) | Wraps a Promise or async function with an `AbortSignal`. |
| [`autoRetry`](./functions/autoRetry.md) | Automatically retries a failing async function with configurable backoff. |
| [`createExponentialBackoffDelayGenerator`](./functions/createExponentialBackoffDelayGenerator.md) | Creates an exponential backoff delay generator. |
| [`fullJitter`](./functions/fullJitter.md) | Applies a full-jitter effect to a retry delay. |
| [`equalJitter`](./functions/equalJitter.md) | Applies an equal-jitter effect to a retry delay. |
| [`compositeRetryDelayGenerator`](./functions/compositeRetryDelayGenerator.md) | Composes a delay generator with jitter and a maximum delay cap. |

### Errors

| Name | Description |
|------|-------------|
| [`E_TIMEOUT`](./Errors.md#e_timeout) | Thrown when an async operation exceeds the configured timeout. |
| [`E_ABORTED`](./Errors.md#e_aborted) | Thrown when an async operation is aborted via an `AbortSignal`. |
| [`E_FIBER_EXITED`](./Errors.md#e_fiber_exited) | Thrown when attempting to interact with a fiber that has already exited. |
| [`E_INVALID_EVENT_LISTENER`](./Errors.md#e_invalid_event_listener) | A registration or removal callback is not a function. |
| [`E_INVALID_MAX_LISTENERS`](./Errors.md#e_invalid_max_listeners) | A listener limit is invalid. |
| [`E_INVALID_EVENT_OPTIONS`](./Errors.md#e_invalid_event_options) | An event name or wait option is invalid. |
| [`E_INVALID_EVENT_SOURCE`](./Errors.md#e_invalid_event_source) | An event-wait source does not support the required subscriptions. |
| [`E_UNHANDLED_ERROR_EVENT`](./Errors.md#e_unhandled_error_event) | An unhandled error event carries a non-Error payload. |
| [`E_MAX_LISTENERS_EXCEEDED`](./Errors.md#e_max_listeners_exceeded) | A soft listener-count limit was exceeded; reported as a warning. |

### Typings

See [Typings.md](./Typings.md) for shared interfaces.

| Name | Description |
|------|-------------|
| [`IPromiseResolver<T>`](./Typings.md#ipromiseresolver) | Function type for a Promise resolver. |
| [`IPromiseRejecter<T>`](./Typings.md#ipromiserejecter) | Function type for a Promise rejecter. |
| [`IRetryDelayGenerator`](./Typings.md#iretrydelaygenerator) | Type for a retry delay generator function. |
| [`IRetryDelayJitterFunction`](./Typings.md#iretrydelayjitterfunction) | Type for a jitter function applied to retry delays. |
| [`IRetryDelayOptions`](./Typings.md#iretrydelayoptions) | Options for `compositeRetryDelayGenerator`. |
| [`IEventName`](./Typings.md#ieventname) | A string or symbol event identifier. |
| [`IEventMap`](./Typings.md#ieventmap) | Maps event names to argument tuples. |
| [`IEventListener`](./Typings.md#ieventlistener) | A synchronous callback for an event's arguments. |
| [`IEventEmitterEvents`](./Typings.md#ieventemitterevents) | The built-in error and listener-lifecycle events. |
| [`IEventNames`](./Typings.md#ieventnames) | Accepted custom and built-in event names. |
| [`IEventArgs`](./Typings.md#ieventargs) | The argument tuple for a selected event. |
| [`IEventEmitter`](./Typings.md#ieventemitter) | The typed instance contract for an emitter. |
| [`IEventOnceOptions`](./Typings.md#ieventonceoptions) | Optional cancellation for named and static event waits. |
| [`ICompatibleEventEmitter`](./Typings.md#icompatibleeventemitter) | The structural subscription contract for an external emitter. |

## EventEmitter examples

Start with the [typed event bus](./classes/EventEmitter.md#typed-event-bus), then
see [Promise event waiting](./functions/once.md#examples) for completion, failure,
cancellation and Web event sources.

Complete runnable examples are available in
[Class.EventEmitter.ts](../../../../packages/examples/src/async/Class.EventEmitter.ts)
and [Function.Once.ts](../../../../packages/examples/src/async/Function.Once.ts),
with matching `.mts` files alongside them. Run both formats from the repository
root:

```bash
npm run example:async --prefix packages/examples
```
