# Typings — `Async`

TypeScript interfaces and type aliases exported from `@litert/utils-async` that are shared across multiple APIs.

[TOC]

## Import

```ts
import type {
    IPromiseResolver, IPromiseRejecter,
    IRetryDelayGenerator, IRetryDelayJitterFunction, IRetryDelayOptions,
} from '@litert/utils-async';
```

---

## `IPromiseResolver<T>`

Source: [Typings.ts](https://github.com/litert/utils.js/blob/master/packages/partials/async/src/Typings.ts)

Function signature type for a Promise's resolve callback.

```ts
type IPromiseResolver<T = unknown> = (value?: T | PromiseLike<T>) => void;
```

---

## `IPromiseRejecter<T>`

Source: [Typings.ts](https://github.com/litert/utils.js/blob/master/packages/partials/async/src/Typings.ts)

Function signature type for a Promise's reject callback.

```ts
type IPromiseRejecter<T = unknown> = (reason: T) => void;
```

---

## `IRetryDelayGenerator`

Source: [Typings.ts](https://github.com/litert/utils.js/blob/master/packages/partials/async/src/Typings.ts)

A function that returns the delay in milliseconds for a given retry attempt number (0-indexed). Used by [`createExponentialBackoffDelayGenerator`](./functions/createExponentialBackoffDelayGenerator.md) and [`compositeRetryDelayGenerator`](./functions/compositeRetryDelayGenerator.md).

```ts
interface IRetryDelayGenerator {
    (attempt: number): number;
}
```

---

## `IRetryDelayJitterFunction`

Source: [Typings.ts](https://github.com/litert/utils.js/blob/master/packages/partials/async/src/Typings.ts)

A function that applies randomization (jitter) to a raw delay value. Used by [`fullJitter`](./functions/fullJitter.md), [`equalJitter`](./functions/equalJitter.md), and [`compositeRetryDelayGenerator`](./functions/compositeRetryDelayGenerator.md).

```ts
interface IRetryDelayJitterFunction {
    (delay: number): number;
}
```

---

## `IRetryDelayOptions`

Source: [Typings.ts](https://github.com/litert/utils.js/blob/master/packages/partials/async/src/Typings.ts)

Options for [`compositeRetryDelayGenerator`](./functions/compositeRetryDelayGenerator.md).

```ts
interface IRetryDelayOptions {
    delayGenerator: IRetryDelayGenerator;
    jitter: IRetryDelayJitterFunction;
    maxDelay: number;
}
```

| Property | Type | Description |
| --- | --- | --- |
| `delayGenerator` | `IRetryDelayGenerator` | Base delay generator (e.g., exponential backoff). |
| `jitter` | `IRetryDelayJitterFunction` | Jitter function to apply on top of the raw delay. |
| `maxDelay` | `number` | Upper bound on the final delay in milliseconds. |

## `IEventName`

Source: [Typings.ts](https://github.com/litert/utils.js/blob/master/packages/partials/async/src/Classes/EventEmitter/Typings.ts#L20)

Names accepted by [EventEmitter](./classes/EventEmitter.md). Empty strings and
symbols are valid; numbers are not. Web EventTarget waits accept strings only.

```ts
type IEventName = string | symbol;
```

The following event types can be imported from `@litert/utils-async` or
`@litert/utils-async/class/EventEmitter`:

```ts
import type {
    IEventName,
    IEventMap,
    IEventListener,
    IEventEmitterEvents,
    IEventNames,
    IEventArgs,
    IEventEmitter,
    IEventOnceOptions,
    ICompatibleEventEmitter,
} from '@litert/utils-async';
```

## `IEventMap`

Source: [Typings.ts](https://github.com/litert/utils.js/blob/master/packages/partials/async/src/Classes/EventEmitter/Typings.ts#L25)

The default event map for an emitter without a custom type argument. Each value
is an argument tuple, not a callback type.

```ts
type IEventMap = Record<IEventName, unknown[]>;
```

Define a more specific map to check names and arguments at call sites:

```ts
interface IImportEvents {

    'imported': [lineNumber: number, name: string];
    'completed': [count: number];
    'error': [error: Error];
}
```

Custom maps do not need string or symbol index signatures. Their declared values
must be arrays or tuples. Built-in events remain available without being listed
in a custom map.

## `IEventListener`

Source: [Typings.ts](https://github.com/litert/utils.js/blob/master/packages/partials/async/src/Classes/EventEmitter/Typings.ts#L32)

```ts
type IEventListener<TArgs extends unknown[] = unknown[]> = (...args: TArgs) => void;
```

A synchronous listener receiving one event's arguments. The emitter ignores
return values and does not await Promises or capture their rejections. TypeScript
can assign value-returning functions to a `void` callback type; that does not add
asynchronous listener support. Handle asynchronous work outside the listener,
for example by awaiting [once](./functions/once.md).

## `IEventEmitterEvents`

Source: [Typings.ts](https://github.com/litert/utils.js/blob/master/packages/partials/async/src/Classes/EventEmitter/Typings.ts#L40)

The built-in event map, included in every emitter's accepted event names.

```ts
interface IEventEmitterEvents {

    'error': [error: unknown];
    'newListener': [eventName: IEventName, listener: IEventListener<never[]>];
    'removeListener': [eventName: IEventName, listener: IEventListener<never[]>];
}
```

| Event | When it occurs |
| --- | --- |
| `error` | Explicitly emitted by a producer. Without a listener, `emit` throws. |
| `newListener` | Before a callback is added. Receives the original callback. |
| `removeListener` | After a registration is removed, including automatic once consumption. Receives the original callback. |

A custom map may narrow an event's tuple, for example to `'error': [error: Error]`.
Metadata callbacks use `never[]` because the event name can identify listeners
with different tuples; the callback value is intended for identification.
See [built-in event behavior](./classes/EventEmitter.md#events).

## `IEventNames`

Source: [Typings.ts](https://github.com/litert/utils.js/blob/master/packages/partials/async/src/Classes/EventEmitter/Typings.ts#L62)

```ts
type IEventNames<TEvents> =
    Extract<keyof TEvents, IEventName> | keyof IEventEmitterEvents;
```

Combines a custom map's string/symbol keys with the built-in event names.
Numeric keys are excluded.

## `IEventArgs`

Source: [Typings.ts](https://github.com/litert/utils.js/blob/master/packages/partials/async/src/Classes/EventEmitter/Typings.ts#L68)

```ts
type IEventArgs<TEvents, TEvent extends IEventNames<TEvents>> =
    TEvent extends keyof TEvents
        ? TEvents[TEvent] extends unknown[]
            ? TEvents[TEvent]
            : never
        : TEvent extends keyof IEventEmitterEvents
            ? IEventEmitterEvents[TEvent]
            : never;
```

Selects an event's argument tuple. A custom declaration takes precedence over a
built-in declaration with the same name. Used by listener parameters, `emit`, and
the typed [once overload](./functions/once.md#typed-emitter).

## `IEventEmitter`

Source: [Typings.ts](https://github.com/litert/utils.js/blob/master/packages/partials/async/src/Classes/EventEmitter/Typings.ts#L80)

The public instance contract implemented by `EventEmitter<T>`. Its generic
parameter has constraint `T extends Record<keyof T, unknown[]>` and defaults to
`IEventMap`. Use it when accepting a typed emitter without depending on its
concrete class. It does not include the class's static members.

| Members | Contract |
| --- | --- |
| `on`, `addListener`, `prependListener`, `once`, `prependOnceListener` | Register typed callbacks; return `this`. See [registration](./classes/EventEmitter.md#methods). |
| `removeListener`, `off`, `removeAllListeners` | Remove registrations; return `this`. |
| `emit` | Accept the chosen event's tuple and return a boolean synchronously. |
| `listeners` | Return a new array containing the original callbacks. |
| `listenerCount` | Count all registrations for a name, or those matching a callback. |
| `eventNames` | Return a new array of registered string/symbol names. |
| `setMaxListeners`, `getMaxListeners` | Configure/read the soft listener limit; setter returns `this`. |

Full method signatures, parameters and examples are in the
[class reference](./classes/EventEmitter.md#methods).

## `IEventOnceOptions`

Source: [Typings.ts](https://github.com/litert/utils.js/blob/master/packages/partials/async/src/Classes/EventEmitter/Typings.ts#L274)

Options shared by [once](./functions/once.md) and `EventEmitter.once`.

```ts
interface IEventOnceOptions {

    signal?: AbortSignal;
}
```

| Property | Required | Meaning |
| --- | --- | --- |
| `signal` | No | Normally cancels the wait with `E_ABORTED`, whose `origin` is `signal.reason`. An already-aborted signal rejects before registration. |

Omit the property for an unbounded wait. Cancellation attempts to remove this
wait's subscriptions; it does not cancel the producer itself. A source that throws
during cleanup can make the wait reject with that failure instead of `E_ABORTED`.
See [once error handling](./functions/once.md#error-handling).

## `ICompatibleEventEmitter`

Source: [Typings.ts](https://github.com/litert/utils.js/blob/master/packages/partials/async/src/Classes/EventEmitter/Typings.ts#L289)

The structural subscription contract for external emitters accepted by `once`.
Other methods, inheritance, and the source's storage implementation are irrelevant.

```ts
interface ICompatibleEventEmitter {

    once(eventName: IEventName, listener: IEventListener): unknown;

    removeListener(eventName: IEventName, listener: IEventListener): unknown;
}
```

| Method | Required behavior |
| --- | --- |
| `once(eventName, listener)` | Register the callback for one occurrence, forwarding the event arguments. |
| `removeListener(eventName, listener)` | Remove the callback registered with that exact identity. |

The methods' return values are ignored. The external-emitter overload resolves
to `unknown[]`; it cannot infer a custom tuple from this structural contract.

