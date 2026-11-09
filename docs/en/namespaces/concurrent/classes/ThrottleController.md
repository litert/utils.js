# Class: ~~`ThrottleController<T>`~~ (Deprecated)

Provide the deprecated compatibility name for single-flight call sharing.

`ThrottleController` is a distinct subclass of `SingleFlightController`;
its constructor, `call()`, and static `wrap()` use the same arguments and
behavior. An instance of the old class is also an instance of the new class.

> **Package:** `@litert/concurrent`
> **Source:** [ThrottleController.ts](https://github.com/litert/utils.js/blob/master/packages/partials/concurrent/src/Classes/ThrottleController.ts#L1)

[TOC]

## Deprecation

> [!WARNING]
> `ThrottleController` is deprecated. Use
> [`SingleFlightController`](./SingleFlightController.md) instead.
>
> The `@litert/concurrent` export and the
> `@litert/concurrent/class/ThrottleController` import path remain available
> for backward compatibility.

## Import

```ts
import { ThrottleController } from '@litert/concurrent';
// The existing '@litert/concurrent/class/ThrottleController' path also remains available.
```

## Migration

Replace the import and constructor name with `SingleFlightController`.
The new class also has its own
`@litert/concurrent/class/SingleFlightController` import path.

```ts
import { SingleFlightController } from '@litert/concurrent';

const read = async (id: string): Promise<string> => `Profile for ${id}`;
const controller = new SingleFlightController(read, (id) => id);
const profile = await controller.call('reader-1');
```

See the [new class reference](./SingleFlightController.md) for the constructor,
methods, error handling, and full examples.
