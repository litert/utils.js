# Function `sleepUntil`

Waits until an absolute millisecond timestamp, optionally allowing cancellation.
Use it to schedule work for a deadline, including waits longer than the native
timer limit of `2147483647` milliseconds (about 24.8 days).

Source: [SleepUntil.ts](https://github.com/litert/utils.js/blob/master/packages/partials/async/src/Functions/SleepUntil.ts#L34)

[TOC]

## Import

```ts
import { sleepUntil } from '@litert/utils-async';
```

The function subpath exports the same function:

```ts
import { sleepUntil } from '@litert/utils-async/functions/SleepUntil';
```

The full bundle exposes it through the `Async` namespace:

```ts
import * as LibUtils from '@litert/utils';

await LibUtils.Async.sleepUntil(Date.now() + 1000);
```

## Signature

```ts
async function sleepUntil(timestamp: number, signal?: AbortSignal): Promise<void>;
```

## Parameters

### `timestamp: number`

The target Unix timestamp in milliseconds, using the same time base as
`Date.now()`. Pass a finite timestamp; runtime argument validation is not
provided. For a relative delay, use [`sleep`](./sleep.md).

A timestamp at or before the current time resolves without scheduling a timer.
An elapsed deadline does not yield to a timer as `sleep(0)` does.

### `signal?: AbortSignal`

Optional signal to cancel a future wait. Cancellation rejects with
[`E_ABORTED`](../Errors.md#e_aborted), including when the signal is already
aborted at the start of a future wait. An already elapsed deadline resolves
even if the signal is aborted.

## Return Value

A `Promise<void>` that resolves with `undefined` when the wall clock reaches
or passes `timestamp`. Timer scheduling may cause completion after the deadline.

Long waits are split into safe timer intervals. The wall clock is checked after
each interval: moving it backward can extend the wait; moving it forward is
noticed at the next timer wake, rather than immediately. This is not a monotonic
elapsed-time measurement.

## Error Handling

The promise rejects with [`E_ABORTED`](../Errors.md#e_aborted) when cancellation
interrupts a future wait. The rejection uses the library error rather than
forwarding `signal.reason`.

## Examples

### Publish at a deadline

```ts
import { sleepUntil } from '@litert/utils-async';

const publishAt = Date.now() + 20;
await sleepUntil(publishAt);
console.log('Publication window is open.');
```

### Cancel a scheduled publication

```ts
import * as UtilAsync from '@litert/utils-async';

const ac = new AbortController();
const cancelTimer = setTimeout(() => {

    ac.abort();
}, 5);

try {

    await UtilAsync.sleepUntil(Date.now() + 1000, ac.signal);
    console.log('Publication window is open.');
}
catch (error) {

    if (!(error instanceof UtilAsync.E_ABORTED)) {

        throw error;
    }

    console.log('Scheduled publication cancelled.');
}
finally {

    clearTimeout(cancelTimer);
}
```

The cancellation example prints `Scheduled publication cancelled.` when the
signal interrupts the wait.
