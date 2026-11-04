# Function `sleep`

Source: [Sleep.ts](https://github.com/litert/utils.js/blob/master/packages/partials/async/src/Functions/Sleep.ts)

Pauses execution for a specified number of milliseconds. Safe for durations longer than `2147483647` ms (~24.8 days) — the JavaScript `setTimeout` maximum. Optionally accepts an `AbortSignal` to cancel the sleep early.

[TOC]

## Import

```ts
import { sleep } from '@litert/utils-async';
```

## Signature

```ts
async function sleep(delayMs: number, signal?: AbortSignal): Promise<void>;
```

## Parameters

- Parameter `delayMs: number`

  Duration to sleep in milliseconds. Must be a non-negative safe integer.

- Parameter `signal?: AbortSignal`

  Optional abort signal. For a positive delay, cancellation rejects the promise
  with [`E_ABORTED`](../Errors.md#e_aborted). Ignored when `delayMs` is `0`.

## Return Value

A `Promise<void>` that resolves after `delayMs` milliseconds.

When `delayMs` is `0`, the function waits for a zero-delay timer before resolving,
even if the supplied signal is already aborted.

## Error Handling

- `TypeError` — The promise rejects if `delayMs` is not a non-negative safe integer.
- [`E_ABORTED`](../Errors.md#e_aborted) — For a positive delay, the promise rejects
  if the signal fires before the sleep completes, or rejects immediately if the
  signal is already aborted. A zero delay ignores cancellation and resolves
  normally.

## Examples

```ts
import * as UtilAsync from '@litert/utils-async';

// Simple delay
await UtilAsync.sleep(1000); // waits 1 second

// Abortable sleep
const ac = new AbortController();
const cancelTimer = setTimeout(() => {

    ac.abort();
}, 500);

try {

    await UtilAsync.sleep(2000, ac.signal); // rejects after about 500ms
}
catch (error) {

    if (!(error instanceof UtilAsync.E_ABORTED)) {

        throw error;
    }

    console.log('Sleep cancelled.');
}
finally {

    clearTimeout(cancelTimer);
}
```
