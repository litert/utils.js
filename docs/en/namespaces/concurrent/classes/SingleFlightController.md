# Class: `SingleFlightController<T>`

Share an in-flight asynchronous execution among calls with the same ID.

Calls with the same ID share the execution's result or rejection while it is
pending. Once it settles, the next call starts a new execution. Calls with
different IDs can run independently.

> **Package:** `@litert/concurrent`
> **Source:** [SingleFlightController.ts](https://github.com/litert/utils.js/blob/master/packages/partials/concurrent/src/Classes/SingleFlightController.ts#L1)

[TOC]

## Import

```ts
import { SingleFlightController } from '@litert/concurrent';
// Or import from '@litert/concurrent/class/SingleFlightController'.
```

## Constructor

The callback type `T` must satisfy
[`IAsyncFunction`](../../ts-types/Typings.md#type-alias-iasyncfunction).

```ts
new SingleFlightController<T extends IAsyncFunction>(
    fn: T,
    callIdMaker: ((...args: Parameters<T>) => string) | null
)
```

| Parameter | Description |
| --- | --- |
| `fn` | The asynchronous function to call. |
| `callIdMaker` | Derives a string ID from the arguments. Pass `null` to share one pending execution across all arguments. |

## Methods

### `call(...args)`

```ts
call(...args: Parameters<T>): Promise<Awaited<ReturnType<T>>>
```

Start the wrapped function or join an execution with the same ID. The first
call's arguments determine the execution; later calls with the same ID receive
its result or rejection. Each call returns a promise; promise object identity
is not guaranteed.

### `SingleFlightController.wrap()`

```ts
static wrap<T extends IAsyncFunction>(
    fn: T,
    callIdMaker: ((...args: Parameters<T>) => string) | null
): T
```

Return a function with the same signature as `fn` that shares pending
executions using the same ID rules as `call()`.

## Error Handling

If the wrapped function rejects or throws, callers of the shared execution
receive the error. Once the execution settles, a later call can retry.
Errors from the ID maker also reject the corresponding call.

## Example

```ts
import { SingleFlightController } from '@litert/concurrent';

let reads = 0;
const fetchUser = async (id: number): Promise<string> => {
    reads++;
    return `Profile for ${id}`;
};

const controller = new SingleFlightController(fetchUser, (id) => String(id));

// One request serves both callers while it is pending.
const [first, second] = await Promise.all([
    controller.call(42),
    controller.call(42),
]);
console.log(first, second, reads); // Profile for 42, Profile for 42, 1

// The wrapper offers the same sharing behavior as a function.
const sharedFetch = SingleFlightController.wrap(fetchUser, (id) => String(id));
const user = await sharedFetch(42);
```

The controller and `sharedFetch` above own separate sets of pending calls.
