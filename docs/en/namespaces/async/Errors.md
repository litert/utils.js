# Errors — `Async`

Source: [Errors.ts](https://github.com/litert/utils.js/blob/master/packages/partials/async/src/Errors.ts)

All error classes in this module extend [`UtilityError`](../ts-types/Errors.md) from `@litert/utils-ts-types`, which provides a `context` property for structured error details and an `origin` property for the original cause.

[TOC]

## Import

```ts
import { E_TIMEOUT, E_ABORTED, E_FIBER_EXITED } from '@litert/utils-async';
```

---

## `E_TIMEOUT`

Thrown when an asynchronous operation exceeds its configured timeout. Extends `UtilityError<IAsyncErrorContext>`.

```ts
class E_TIMEOUT extends UtilityError<IAsyncErrorContext> {
    readonly name: 'timeout';
    readonly message: 'Operation timed out.';
    readonly unresolvedPromise?: Promise<unknown>;

    constructor(ctx?: IAsyncErrorContext, origin?: unknown);
}
```

### Properties

- `unresolvedPromise?: Promise<unknown>`

  A reference to the still-pending Promise when the timeout fired, if provided in the context. Use this to track or collect the eventual result of the original task.

### Usage

```ts
import { withTimeout, E_TIMEOUT } from '@litert/utils-async';

try {
    await withTimeout(1000, fetch('https://example.com/slow'));
} catch (e) {
    if (e instanceof E_TIMEOUT) {
        console.error('Timed out after 1 second');
        console.log('Still pending:', e.unresolvedPromise);
    }
}
```

---

## `E_ABORTED`

Thrown when an asynchronous operation is cancelled via an `AbortSignal`. Extends `UtilityError<IAsyncErrorContext>`.

```ts
class E_ABORTED extends UtilityError<IAsyncErrorContext> {
    readonly name: 'aborted';
    readonly message: 'Operation aborted.';

    constructor(context?: IAsyncErrorContext, origin?: unknown);

    static isAbortedError(v: unknown): boolean;
}
```

> [!NOTE]
> `instanceof E_ABORTED` also returns `true` for standard `DOMException` instances with `name === 'AbortError'`, via `Symbol.hasInstance`. Use `E_ABORTED.isAbortedError(v)` for portable checks that cover both cases.

### Static Methods

- `E_ABORTED.isAbortedError(v: unknown): boolean`

  Returns `true` if `v` is an instance of `E_ABORTED` **or** a standard `AbortError` (a `DOMException` with `name === 'AbortError'`). Useful for portably handling abort errors regardless of origin.

### Usage

```ts
import { sleep, E_ABORTED } from '@litert/utils-async';

const ac = new AbortController();
setTimeout(() => ac.abort(), 500);

try {
    await sleep(2000, ac.signal);
} catch (e) {
    if (e instanceof E_ABORTED) {
        console.log('Sleep was aborted');
    }
}
```

---

## `E_FIBER_EXITED`

Thrown when attempting to resume or interact with a fiber (`FiberController`) that has already finished execution. Extends `UtilityError<IAsyncErrorContext>`.

```ts
class E_FIBER_EXITED extends UtilityError<IAsyncErrorContext> {
    readonly name: 'fiber_exited';
    readonly message: 'Fiber has already exited.';

    constructor(context?: IAsyncErrorContext, origin?: unknown);
}
```

### Usage

```ts
import { FiberController, E_FIBER_EXITED } from '@litert/utils-async';

const fiber = new FiberController({ main: async (ctx) => { /* ... */ } });
await fiber.waitForExit();

try {
    fiber.resume(); // Fiber already exited
} catch (e) {
    if (e instanceof E_FIBER_EXITED) {
        console.error('Cannot resume: fiber has already exited');
    }
}
```

## EventEmitter errors

The following six errors are exported from the package root and the EventEmitter
subpath. They extend `UtilityError`, with `context` for diagnostic fields and
`origin` for the original cause or payload.

```ts
import {
    E_INVALID_EVENT_LISTENER,
    E_INVALID_MAX_LISTENERS,
    E_INVALID_EVENT_OPTIONS,
    E_INVALID_EVENT_SOURCE,
    E_UNHANDLED_ERROR_EVENT,
    E_MAX_LISTENERS_EXCEEDED,
} from '@litert/utils-async/class/EventEmitter';
```

`@litert/utils-async/errors` exports the package-level errors above, including
`E_ABORTED`; it does not export these six EventEmitter-specific errors.

Each emitter error has constructor `(context?: IDict, origin?: unknown)`, with
defaults `{}` and `null`. `IDict` is the dictionary type from
`@litert/utils-ts-types`. Each instance inherits `message`, `context`, and `origin`;
the sections below give its fixed `name` and the fields provided by emitter APIs.

### `E_INVALID_EVENT_LISTENER`

Source: [Errors.ts](https://github.com/litert/utils.js/blob/master/packages/partials/async/src/Classes/EventEmitter/Errors.ts#L23)

`name: 'invalid_event_listener'`. A registration or `removeListener`/`off` call
received a non-function callback. Context contains `event` and `value`.

### `E_INVALID_MAX_LISTENERS`

Source: [Errors.ts](https://github.com/litert/utils.js/blob/master/packages/partials/async/src/Classes/EventEmitter/Errors.ts#L35)

`name: 'invalid_max_listeners'`. An instance or static limit is not a non-negative
safe integer or `Infinity`. Context contains the rejected `value`.

### `E_INVALID_EVENT_OPTIONS`

Source: [Errors.ts](https://github.com/litert/utils.js/blob/master/packages/partials/async/src/Classes/EventEmitter/Errors.ts#L47)

`name: 'invalid_event_options'`. An event name is invalid, or `once` received invalid
options or a value that is not an AbortSignal in `options.signal`. EventTarget
waits require a string name. Context identifies `eventName`, the invalid options
`value`, or the invalid `signal` option, depending on the failure.

### `E_INVALID_EVENT_SOURCE`

Source: [Errors.ts](https://github.com/litert/utils.js/blob/master/packages/partials/async/src/Classes/EventEmitter/Errors.ts#L59)

`name: 'invalid_event_source'`. The source passed to `once` has neither the
[compatible emitter methods](./Typings.md#icompatibleeventemitter) nor
EventTarget-style subscription methods. Context contains the rejected `value`.

### `E_UNHANDLED_ERROR_EVENT`

Source: [Errors.ts](https://github.com/litert/utils.js/blob/master/packages/partials/async/src/Classes/EventEmitter/Errors.ts#L74)

`name: 'unhandled_error_event'`. `emit('error', payload)` had no listener and
`payload` was not an Error. The original payload is both `context.payload` and
`origin`. An Error payload is thrown directly instead of being wrapped.

### `E_MAX_LISTENERS_EXCEEDED`

Source: [Errors.ts](https://github.com/litert/utils.js/blob/master/packages/partials/async/src/Classes/EventEmitter/Errors.ts#L89)

`name: 'max_listeners_exceeded'`. Reported via `console.warn` when a registration
exceeds an enabled soft limit. It is a warning, not a thrown registration failure.
Context contains `emitter`, `eventName`, `listenerCount`, and `maxListeners`.

### Handling invalid configuration

```ts
import { EventEmitter, E_INVALID_MAX_LISTENERS } from '@litert/utils-async';

const emitter = new EventEmitter();

try {

    emitter.setMaxListeners(-1);
}
catch (error) {

    if (!(error instanceof E_INVALID_MAX_LISTENERS)) {

        throw error;
    }

    console.log(error.name); // invalid_max_listeners
}
```

For event waiting, validation errors and cancellation are Promise rejections.
See [once error handling](./functions/once.md#error-handling).
