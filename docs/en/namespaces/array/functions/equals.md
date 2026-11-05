# Function `equals`

Check whether two arrays have the same elements in the same order.

The arrays must have the same length, and each pair of elements at the same
position must match. For example, `[1, 1, 2]` differs from `[1, 2, 2]`. The
function does not change either input array.

[TOC]

Package: `@litert/utils-array`

Source: [Equals.ts](https://github.com/litert/utils.js/blob/master/packages/partials/array/src/Functions/Equals.ts)

## Import

```ts
import { equals } from '@litert/utils-array';
// Or import the function subpath:
import { equals as arraysEqual } from '@litert/utils-array/functions/Equals';
// Or use the bundle namespace:
import * as LibUtils from '@litert/utils';
// LibUtils.Array.equals(a, b)
```

## Signature

```ts
import type * as tT from '@litert/utils-ts-types';

// Basic values: compare may be omitted.
declare function equals<T extends tT.IBasicType>(
    a: readonly T[],
    b: readonly T[],
    compare?: tT.IFunction<[x: T, y: T], boolean>,
): boolean;

// Other values: pass compare, or null to compare object instances.
declare function equals<T>(
    a: readonly T[],
    b: readonly T[],
    compare: tT.IFunction<[x: T, y: T], boolean> | null,
): boolean;
```

`IBasicType` includes string, number, boolean, symbol, bigint, null and undefined.
TypeScript allows `compare` to be omitted only for basic values. The function
does not check element types at runtime.

## Parameters

### `a: readonly T[]`

The first array. Each of its elements is passed as the first callback argument.

### `b: readonly T[]`

The second array. Elements at corresponding indices are passed as the second
callback argument.

### `compare`

A callback that returns `true` when its two elements are equal. It compares
elements at the same array position rather than returning a key.

Omit it for basic values or pass `null` to compare the elements directly.
The default comparison does not convert types: `1` does not match `'1'`, `NaN`
matches `NaN`, and `0` matches `-0`. Objects match only when they are the same
instance. A supplied callback is used for each compared pair even when `a` and
`b` are the same array.

## Return Value

`true` when lengths match and the elements at every position are equal;
otherwise `false`. Two empty arrays are equal. Empty slots in sparse arrays
are read as `undefined`.

After checking both arrays and `compare`, the function returns `false` for
different lengths without calling the callback. For equal lengths, comparison
stops at the first mismatch.

## Error Handling

The function checks arguments in the order below before checking array lengths
or calling `compare`. If a check fails, it throws a native `TypeError` with the
listed message, even when the arrays are empty or have different lengths.

| Parameter | Requirement | Error message |
| --- | --- | --- |
| `a`, `b` | Both must be arrays | `a and b must be arrays` |
| `compare` | Must be a function, `null` or `undefined` | `compare must be a function, null or undefined` |

Errors thrown by `compare` are passed to the caller.

## Examples

```ts
import { equals } from '@litert/utils-array';

// Detect whether an ordered list of selected account IDs changed.
const saved = [{ id: 1 }, { id: 2 }];
const current = [{ id: 1 }, { id: 2 }];
const reordered = [{ id: 2 }, { id: 1 }];

console.log(equals(saved, current, (x, y) => x.id === y.id)); // true
console.log(equals(saved, reordered, (x, y) => x.id === y.id)); // false
console.log(equals([NaN, -0], [NaN, 0])); // true

let comparisons = 0;
const same = equals([1], [1, 2], (x, y) => {
    comparisons++;
    return x === y;
});
console.log(same, comparisons); // false 0
```
