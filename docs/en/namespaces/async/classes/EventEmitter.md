# Class `EventEmitter<T>`

A typed event publisher for synchronous notifications. Use it as a standalone
event bus or extend it in a class that publishes business events; use
[once](../functions/once.md) when a consumer needs to await an event.

Source: [EventEmitter.ts](https://github.com/litert/utils.js/blob/master/packages/partials/async/src/Classes/EventEmitter/EventEmitter.ts#L47)

[TOC]

## Import

```ts
import { EventEmitter } from '@litert/utils-async';
```

The dedicated class entry point exports the class, `once`, its public types and
its error classes:

```ts
import { EventEmitter, once } from '@litert/utils-async/class/EventEmitter';
```

With the full bundle, use `Async.EventEmitter`:

```ts
import { Async } from '@litert/utils';

const events = new Async.EventEmitter();
```

## Constructor

### Signature

```ts
new EventEmitter<T>();
```

There are no constructor options. `T` maps event names to argument tuples, with
constraint `T extends Record<keyof T, unknown[]>` and default `IEventMap`.
Omitting it allows arbitrary string/symbol names with `unknown[]` arguments.
See [event map types](../Typings.md#ieventmap).

### Typed event bus

```ts
import { EventEmitter } from '@litert/utils-async';

interface IPaymentEvents {

    'paid': [orderId: string, amount: number];
    'error': [error: Error];
}

const payments = new EventEmitter<IPaymentEvents>();

payments.on('error', error => {

    console.error('Payment failed:', error.message);
});
payments.on('paid', (orderId, amount) => {

    console.log('Receipt:', orderId, amount);
});
payments.once('paid', orderId => {

    console.log('First payment:', orderId);
});

payments.emit('paid', 'order-001', 29);
payments.emit('paid', 'order-002', 49);
// Receipt: order-001 29
// First payment: order-001
// Receipt: order-002 49
```

Names and arguments are inferred from `IPaymentEvents`. Every registration is
independent, including repeated registrations of the same function.

## Properties

### Static `defaultMaxListeners`

```ts
static get defaultMaxListeners(): number;
static set defaultMaxListeners(count: number);
```

The shared soft limit, initially `10`. Existing instances without an explicit
instance limit follow changes to this value. Allowed values are non-negative
safe integers and `Infinity`; `0` and `Infinity` disable warnings.

Exceeding an enabled limit reports
[E_MAX_LISTENERS_EXCEEDED](../Errors.md#e_max_listeners_exceeded) through
`console.warn`, but still registers the callback. Each event warns at most once
until its listener list becomes empty and is later recreated. Dropping below the
threshold while retaining listeners does not reset this warning state.

An invalid setting throws [E_INVALID_MAX_LISTENERS](../Errors.md#e_invalid_max_listeners).

```ts
import { EventEmitter } from '@litert/utils-async';

const originalDefault = EventEmitter.defaultMaxListeners;
const events = new EventEmitter();

try {

    EventEmitter.defaultMaxListeners = 20;
    console.log(events.getMaxListeners()); // 20: follows the shared default.
    events.setMaxListeners(5);
    EventEmitter.defaultMaxListeners = 30;
    console.log(events.getMaxListeners()); // 5: this instance has an override.
}
finally {

    EventEmitter.defaultMaxListeners = originalDefault;
}
```

## Methods

In the signatures below, `TEv extends IEventNames<T>` selects an event and
`IEventArgs<T, TEv>` selects its argument tuple. These are
[public types](../Typings.md#ieventargs). Methods returning `this` support chaining
and retain a subclass's type.

### `on()` and `addListener()`

```ts
on<TEv extends IEventNames<T>>(
    eventName: TEv,
    listener: IEventListener<IEventArgs<T, TEv>>,
): this;
addListener<TEv extends IEventNames<T>>(
    eventName: TEv,
    listener: IEventListener<IEventArgs<T, TEv>>,
): this;
```

Append a persistent callback. `addListener` is an alias for `on`. `eventName` can
be a string, including `''`, or a symbol. `listener` must be a function; duplicate
registrations are retained. See the typed payment example above.

### `prependListener()`

```ts
prependListener<TEv extends IEventNames<T>>(
    eventName: TEv,
    listener: IEventListener<IEventArgs<T, TEv>>,
): this;
```

Insert a persistent callback before existing callbacks for that event. A later
prepended callback runs before an earlier prepended callback.

### `once()` and `prependOnceListener()`

```ts
once<TEv extends IEventNames<T>>(
    eventName: TEv,
    listener: IEventListener<IEventArgs<T, TEv>>,
): this;
prependOnceListener<TEv extends IEventNames<T>>(
    eventName: TEv,
    listener: IEventListener<IEventArgs<T, TEv>>,
): this;
```

Register a callback for one occurrence. `once` appends; `prependOnceListener`
inserts at the front. The registration is removed before its callback runs, so
recursive emission cannot invoke that registration twice.

These are callback subscriptions returning the emitter. The standalone
[`once(source, name)`](../functions/once.md) and static `EventEmitter.once` return
Promises instead.

```ts
import { EventEmitter } from '@litert/utils-async';

const events = new EventEmitter();

events.addListener('message', () => console.log('save'));
events.prependListener('message', () => console.log('audit'));
events.once('message', () => console.log('welcome'));
events.prependOnceListener('message', () => console.log('initialize'));

events.emit('message'); // initialize, audit, save, welcome
events.emit('message'); // audit, save
```

### `removeListener()` and `off()`

```ts
removeListener<TEv extends IEventNames<T>>(
    eventName: TEv,
    listener: IEventListener<IEventArgs<T, TEv>>,
): this;
off<TEv extends IEventNames<T>>(
    eventName: TEv,
    listener: IEventListener<IEventArgs<T, TEv>>,
): this;
```

Remove one registration matching the original callback. `off` is an alias.
The callback reference must be identical to the one passed when subscribing.
A missing callback is harmless.

Matching starts at the end of the current listener list. With ordinary `on`
registrations, this removes the latest matching registration. If prepend methods
are also used, the relevant order is the current invocation order, rather than
registration time.

```ts
import { EventEmitter } from '@litert/utils-async';

const events = new EventEmitter();

function refresh(): void {

    console.log('Refresh the dashboard');
}

events.on('updated', refresh);
events.on('updated', refresh);
events.off('updated', refresh);
console.log(events.listenerCount('updated', refresh)); // 1
events.removeListener('updated', refresh);
console.log(events.listenerCount('updated')); // 0
```

### `removeAllListeners()`

```ts
removeAllListeners<TEv extends IEventNames<T>>(eventName?: E): this;
```

Remove every registration for the supplied event. Omit `eventName`, or pass
`undefined`, to clear every event. An empty string selects the empty-string event.
Removal notifications are described under [Events](#events).

Use this when you own the emitter or the event's subscriptions; otherwise remove
your own callback with `off` so other consumers remain subscribed.

```ts
import { EventEmitter } from '@litert/utils-async';

const events = new EventEmitter();

events.on('message', () => console.log('message'));
events.on('closed', () => console.log('closed'));
events.removeAllListeners('message');
console.log(events.eventNames()); // ['closed']
events.removeAllListeners();
console.log(events.eventNames()); // []
```

### `emit()`

```ts
emit<TEv extends IEventNames<T>>(eventName: TEv, ...args: IEventArgs<T, TEv>): boolean;
```

Invoke callbacks synchronously in their current order, passing `args` separately.
Returns `true` if the event had registrations and `false` otherwise, except for
the special unhandled `error` behavior below. All callback calls finish before
`emit` returns normally. If a callback throws, dispatch stops and the exception
propagates to the caller immediately.

Ordinary functions receive the emitter as `this`; arrow functions keep their
lexical `this`. Return values are ignored. The emitter does not await async
callbacks or capture rejected Promises; use [Promise event waiting](../functions/once.md)
to perform asynchronous consumer work after an event.

Dispatch uses the current callbacks as a snapshot. Additions wait for a later
emission. An ordinary callback removed during emission still runs if it is in
the snapshot; a one-time callback removed before its turn is skipped.

```ts
import { EventEmitter } from '@litert/utils-async';

const events = new EventEmitter();

events.on('saved', () => console.log('listener'));
console.log('before');
console.log('handled:', events.emit('saved'));
console.log('after');
// before
// listener
// handled: true
// after
```

### `listeners()`

```ts
listeners<TEv extends IEventNames<T>>(
    eventName: TEv,
): Array<IEventListener<IEventArgs<T, TEv>>>;
```

Return a new array of original callbacks in invocation order, including duplicates
and one-time registrations. Mutating the array does not alter subscriptions.
Invoking an original callback directly does not consume a one-time registration.

### `listenerCount()`

```ts
listenerCount<TEv extends IEventNames<T>>(
    eventName: TEv,
    listener?: IEventListener<IEventArgs<T, TEv>>,
): number;
```

Count registrations for `eventName`. Supplying the original `listener` counts only
that callback's registrations. Missing events or callbacks return `0`.

### `eventNames()`

```ts
eventNames(): Array<IEventNames<T>>;
```

Return a new array of names with listeners: string names first, then symbols.
Mutating the array does not change subscriptions.

```ts
import { EventEmitter } from '@litert/utils-async';

const events = new EventEmitter();
const changed = Symbol('changed');

function refresh(): void {

    console.log('Refresh');
}

events.on(changed, refresh);
events.once(changed, refresh);
console.log(events.listeners(changed)[0] === refresh); // true
console.log(events.listenerCount(changed)); // 2
console.log(events.eventNames()[0] === changed); // true
events.listeners(changed).pop();
console.log(events.listenerCount(changed)); // Still 2.
```

### `setMaxListeners()` and `getMaxListeners()`

```ts
setMaxListeners(count: number): this;
getMaxListeners(): number;
```

Set an instance override or read its effective soft limit. The accepted values,
warning behavior and validation error are the same as for
[`defaultMaxListeners`](#static-defaultmaxlisteners).

```ts
import { EventEmitter } from '@litert/utils-async';

const events = new EventEmitter();

events.setMaxListeners(25);
console.log(events.getMaxListeners()); // 25
events.setMaxListeners(0); // Disable warnings for this instance.
```

### Static `once()`

`EventEmitter.once(source, eventName, options?)` has the same three overloads,
parameter types, inferred results and rejection behavior as
[`once`](../functions/once.md#signature): typed emitter, compatible emitter and
EventTarget. It does not create an emitter instance.

```ts
import { EventEmitter } from '@litert/utils-async';

const events = new EventEmitter();
const saved = EventEmitter.once(events, 'saved', {
    'signal': AbortSignal.timeout(1000),
});

events.emit('saved', 'receipt-001');
const [receiptId] = await saved;
console.log(receiptId); // receipt-001
```

## Events

### `error`

Explicitly emitted errors are delivered to registered `error` callbacks. Without
one, an Error payload is thrown unchanged; any other payload produces
[E_UNHANDLED_ERROR_EVENT](../Errors.md#e_unhandled_error_event), preserving the
payload in `origin` and `context.payload`. Register an error handler whenever a
producer may emit this event.

A synchronous exception thrown by any callback propagates directly from `emit`
and stops the remaining callbacks. It is not converted into an `error` event.

```ts
import { EventEmitter } from '@litert/utils-async';

const events = new EventEmitter();

events.on('error', error => console.log('Error event:', error));
events.emit('error', new Error('Import source is unavailable.'));

events.on('row', () => {

    throw new Error('Invalid row');
});

try {

    events.emit('row');
}
catch (error) {

    console.log('Caught from emit:', (error as Error).message); // Invalid row
}
```

### `newListener` and `removeListener`

Both receive `(eventName, originalCallback)`. `newListener` runs before addition,
so a callback it adds to the same event can appear before the pending addition.
`removeListener` runs after removal, including once consumption before invocation.
When clearing all events, `removeListener` observers are removed last.

```ts
import { EventEmitter } from '@litert/utils-async';

const events = new EventEmitter();

function refresh(): void {

    console.log('Refresh');
}

events.on('newListener', (name, listener) => {

    if (name === 'updated') {

        console.log('Adding refresh:', listener === refresh);
    }
});
events.on('removeListener', (name, listener) => {

    if (name === 'updated') {

        console.log('Removed refresh:', listener === refresh);
    }
});
events.once('updated', refresh);
events.emit('updated');
// Adding refresh: true
// Removed refresh: true
// Refresh
```

## Error Handling

| Error | When it occurs |
| --- | --- |
| [E_INVALID_EVENT_OPTIONS](../Errors.md#e_invalid_event_options) | An event-name operation receives neither a string nor a symbol. |
| [E_INVALID_EVENT_LISTENER](../Errors.md#e_invalid_event_listener) | Registration, `removeListener` or `off` receives a non-function callback. |
| [E_INVALID_MAX_LISTENERS](../Errors.md#e_invalid_max_listeners) | A static or instance listener limit is invalid. |
| [E_UNHANDLED_ERROR_EVENT](../Errors.md#e_unhandled_error_event) | An unhandled error event contains a non-Error payload. |
| Original Error or listener exception | Unhandled Error payloads and synchronous callback failures propagate unchanged. |

These instance operations throw synchronously. Static `once` returns a Promise;
its validation and source failures are covered in
[once error handling](../functions/once.md#error-handling).

## Examples

### Extend a typed emitter

```ts
import { EventEmitter } from '@litert/utils-async';

interface IImporterEvents {

    'imported': [name: string];
    'completed': [count: number];
    'error': [error: Error];
}

/**
 * Imports names and reports each accepted row.
 *
 * @event imported Reports a trimmed name.
 * @event completed Reports the imported count.
 * @event error Reports an empty row; callers must handle it.
 */
class NameImporter extends EventEmitter<IImporterEvents> {

    public run(names: readonly string[]): void {

        let count = 0;

        for (const row of names) {

            const name = row.trim();

            if (!name) {

                this.emit('error', new Error('A name cannot be empty.'));
                return;
            }

            count++;
            this.emit('imported', name);
        }

        this.emit('completed', count);
    }
}

const importer = new NameImporter();

importer.on('imported', name => console.log('Imported:', name));
importer.on('completed', count => console.log('Completed:', count));
importer.on('error', error => console.error(error.message));
importer.run([' Alice ', ' Bob ']);
// Imported: Alice
// Imported: Bob
// Completed: 2
```

See the complete runnable examples in
[Class.EventEmitter.ts](../../../../../packages/examples/src/async/Class.EventEmitter.ts)
and its [ES module counterpart](../../../../../packages/examples/src/async/Class.EventEmitter.mts).
