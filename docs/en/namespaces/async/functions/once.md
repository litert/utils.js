# Function `once`

Wait for one future event and resolve with its arguments. Use this to connect
event-producing code to an async consumer without registering an async callback
on a synchronous emitter.

Source: [Fn.Once.ts](https://github.com/litert/utils.js/blob/master/packages/partials/async/src/Classes/EventEmitter/Fn.Once.ts#L56)

[TOC]

## Import

```ts
import { once } from '@litert/utils-async';
```

The class subpath also exports the function:

```ts
import { EventEmitter, once } from '@litert/utils-async/class/EventEmitter';
```

With the bundle use `Async.once`. `Async.EventEmitter.once` and
`EventEmitter.once` provide the equivalent static API. There is no dedicated
`@litert/utils-async/functions/Once` entry point.

```ts
import { Async } from '@litert/utils';

const events = new Async.EventEmitter();
const saved = Async.once(events, 'saved');

events.emit('saved', 'receipt-001');
console.log(await saved); // ['receipt-001']
```

## Signature

The types below are exported [shared types](../Typings.md#ieventonceoptions).

### Typed emitter

```ts
function once<
    T extends Record<keyof T, unknown[]>,
    TEv extends IEventNames<T>
>(
    emitter: IEventEmitter<T>,
    eventName: TEv,
    options?: IEventOnceOptions,
): Promise<IEventArgs<T, TEv>>;
```

Checks event names and preserves their argument tuples, including optional/rest
arguments and symbol-named events. Applicable to direct instances and subclasses.

### Compatible external emitter

```ts
function once<TEmitter extends ICompatibleEventEmitter>(
    emitter: TEmitter extends IEventEmitter<infer _T> ? never : TEmitter,
    eventName: IEventName,
    options?: IEventOnceOptions,
): Promise<unknown[]>;
```

Accepts an external source with `once` and `removeListener`. The conditional
parameter keeps typed emitters in the first overload, so unknown typed event names
cannot silently fall back to an untyped overload.

### EventTarget

```ts
function once(
    emitter: EventTarget,
    eventName: string,
    options?: IEventOnceOptions,
): Promise<[Event]>;
```

Accepts EventTarget-style sources, including AbortSignal, with string event names.
The result contains the dispatched Event itself.

## Parameters

### `emitter`

The typed emitter, [compatible emitter](../Typings.md#icompatibleeventemitter), or
EventTarget to observe. A source exposing both subscription styles uses emitter
semantics.

### `eventName`

The future event to wait for. Emitters accept strings and symbols; EventTarget
accepts strings only. Empty strings are valid. Events emitted before this call
are not buffered or replayed.

### `options`

Optional [IEventOnceOptions](../Typings.md#ieventonceoptions), defaulting to `{}`.
Set `signal` to cancel the wait. An already-aborted signal rejects before source
listeners are registered. Later cancellation normally rejects with
[E_ABORTED](../Errors.md#e_aborted), preserving `signal.reason` as `origin`.

Cancellation ends the wait, not the underlying operation. Pass a cancellation
signal to the producer separately if it needs to stop work. Source cleanup errors
can take precedence over the cancellation error; see [Error Handling](#error-handling).

## Return Value

A Promise resolving to the event's argument tuple: `[]` for no arguments,
`[value]` for one, or the full tuple for multiple arguments. Compatible external
emitters return `unknown[]`; EventTarget returns `[Event]`.

When the wait settles, it removes its own subscriptions while leaving other
consumers' subscriptions intact. If an external source throws during removal,
cleanup is attempted and the wait rejects with the first cleanup failure; removal
cannot be guaranteed when the source refuses it.

## Error Handling

| Cause | Rejection |
| --- | --- |
| Emitter `error` while waiting for another event | The original error payload, unchanged; it need not be an Error. |
| Waiting for the emitter's `error` itself | Resolves normally with that event's argument tuple. |
| EventTarget `error` | An ordinary event. It resolves an explicit error wait and does not reject waits for other event types. |
| `options.signal` aborts | Normally [E_ABORTED](../Errors.md#e_aborted), with the abort reason in `origin`. A source cleanup failure can take precedence. |
| Invalid source | [E_INVALID_EVENT_SOURCE](../Errors.md#e_invalid_event_source). |
| Invalid name, options object or signal | [E_INVALID_EVENT_OPTIONS](../Errors.md#e_invalid_event_options). |
| Source registration or cleanup throws | Rejects with the source failure. An error while undoing partial registrations can supersede the initial registration error. |

Validation failures are Promise rejections, not synchronous exceptions from the
call. Attach a rejection handler or await inside `try`/`catch`. A temporary error
subscription exists only while the wait is active; producers that may emit errors
outside that interval still need an appropriate long-lived error handler.

## Examples

### Wait before starting the producer

```ts
import { EventEmitter, once } from '@litert/utils-async';

interface IExportEvents {

    'completed': [fileName: string, rowCount: number];
    'error': [error: Error];
}

const exporter = new EventEmitter<IExportEvents>();
const completed = once(exporter, 'completed', {
    'signal': AbortSignal.timeout(1000),
});

queueMicrotask(() => {

    exporter.emit('completed', 'customers.csv', 2);
});

const [fileName, rowCount] = await completed;
console.log(fileName, rowCount); // customers.csv 2
// fileName is inferred as string; rowCount is number.
```

The wait subscribes when called. Calling it after the event has already fired
would wait for a later occurrence. `emitter.once(name, callback)` is a different,
[callback-based API](../classes/EventEmitter.md#once-and-prependoncelistener).

### Register multiple waits together

```ts
import { EventEmitter, once } from '@litert/utils-async';

interface IStartupEvents {

    'connected': [endpoint: string];
    'ready': [queueName: string];
    'error': [error: Error];
}

const service = new EventEmitter<IStartupEvents>();
const options = { 'signal': AbortSignal.timeout(1000) };
const connected = once(service, 'connected', options);
const ready = EventEmitter.once(service, 'ready', options);

queueMicrotask(() => {

    service.emit('connected', 'service.example:443');
    service.emit('ready', 'invoices');
});

const [[endpoint], [queueName]] = await Promise.all([connected, ready]);
console.log(endpoint, queueName); // service.example:443 invoices
```

Creating the ready wait only after `await connected` would miss the ready event
in this example: both events fire before the awaiting consumer resumes.

### Handle an emitter failure

```ts
import { EventEmitter, once } from '@litert/utils-async';

const exporter = new EventEmitter();
const completed = once(exporter, 'completed', {
    'signal': AbortSignal.timeout(1000),
});
const failure = new Error('The export source is unavailable.');

queueMicrotask(() => {

    exporter.emit('error', failure);
});

try {

    await completed;
}
catch (error) {

    if (error !== failure) {

        throw error;
    }

    console.log('Export failed:', failure.message);
}
```

### Cancel the wait

```ts
import { EventEmitter, once, E_ABORTED } from '@litert/utils-async';

const exporter = new EventEmitter();
const controller = new AbortController();
const reason = new Error('The user closed the dialog.');
const completed = once(exporter, 'completed', { 'signal': controller.signal });

controller.abort(reason);

try {

    await completed;
}
catch (error) {

    if (!(error instanceof E_ABORTED)) {

        throw error;
    }

    console.log(error.origin === reason); // true
    console.log(exporter.listenerCount('completed')); // 0
}
```

### Wait for EventTarget events

```ts
import { once } from '@litert/utils-async';

const form = new EventTarget();
const options = { 'signal': AbortSignal.timeout(1000) };
const submitted = once(form, 'submit', options);
const errorReported = once(form, 'error', options);

form.dispatchEvent(new Event('error'));
form.dispatchEvent(new Event('submit'));

const [[submitEvent], [errorEvent]] = await Promise.all([submitted, errorReported]);
console.log(submitEvent.type, errorEvent.type); // submit error
```

Here the error event completes its own wait without rejecting the submit wait.

### Observe an AbortSignal as the source

```ts
import { once } from '@litert/utils-async';

const operation = new AbortController();
const stopped = once(operation.signal, 'abort', {
    'signal': AbortSignal.timeout(1000),
});

operation.abort('The window closed');

const [event] = await stopped;
console.log(event.type); // abort
console.log(operation.signal.reason); // The window closed
```

The source signal's abort event resolves this wait. In contrast, aborting the
independent `options.signal` rejects it with `E_ABORTED`. Already-aborted source
signals do not replay their abort event; only an already-aborted cancellation
signal rejects immediately.

See the complete runnable examples in
[Function.Once.ts](../../../../../packages/examples/src/async/Function.Once.ts)
and its [ES module counterpart](../../../../../packages/examples/src/async/Function.Once.mts).
