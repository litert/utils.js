# Function `intersection`

Return the elements shared by two arrays, without duplicates.

The result follows the order of `a` and uses its first element for each matching
value or key. The function does not change either input array.

[TOC]

Package: `@litert/utils-array`

Source: [Intersection.ts](https://github.com/litert/utils.js/blob/master/packages/partials/array/src/Functions/Intersection.ts)

## Import

```ts
import { intersection } from '@litert/utils-array';
// Or import the function subpath:
import { intersection as intersect } from '@litert/utils-array/functions/Intersection';
// Or use the bundle namespace:
import * as LibUtils from '@litert/utils';
// LibUtils.Array.intersection(a, b)
```

## Signature

```ts
import type * as tT from '@litert/utils-ts-types';

// Basic values: makeKey may be omitted.
declare function intersection<T extends tT.IBasicType>(
    a: readonly T[],
    b: readonly T[],
    makeKey?: tT.IFunction<[value: T]>,
): T[];

// Other values: pass makeKey, or null to compare object instances.
declare function intersection<T>(
    a: readonly T[],
    b: readonly T[],
    makeKey: tT.IFunction<[value: T]> | null,
): T[];
```

`IBasicType` includes string, number, boolean, symbol, bigint, null and undefined.
TypeScript allows `makeKey` to be omitted only for basic values. The function
does not check element types at runtime.

## Parameters

### `a: readonly T[]`

The first array. The result contains elements from this array in their original
order.

### `b: readonly T[]`

The second array. An element from `a` is kept only if it matches an element in
`b`. Repeated values or keys do not produce duplicate results.

### `makeKey`

A callback that returns the value used to decide whether two elements match.
It is applied to both arrays and can return any value. Elements that should
match must produce the same key. Omit the callback for basic values, or pass
`null` to compare the elements directly.

Values and keys are compared without converting their types: `1` does not match
`'1'`, `NaN` matches `NaN`, and `0` matches `-0`. Objects match only when they are
the same instance. Returning a new object for each callback call does not make
those keys equal, even if their properties match.

## Return Value

A new array containing the first element from `a` for each value or key found
in both arrays, in the same order as `a`. The result is empty if either input is
empty or no elements match. Objects are the original instances from `a`; their
properties are not combined with properties from `b`.

## Error Handling

The function checks arguments in the order below, even when an input is empty.
If a check fails, it throws a native `TypeError` with the listed message.

| Parameter | Requirement | Error message |
| --- | --- | --- |
| `a`, `b` | Both must be arrays | `a and b must be arrays` |
| `makeKey` | Must be a function, `null` or `undefined` | `makeKey must be a function, null or undefined` |

Errors thrown by `makeKey` are passed to the caller.

## Examples

```ts
import { intersection } from '@litert/utils-array';

// Keep the local record when a remote list confirms that the account is active.
const local = [
    { id: 2, name: 'Bob' },
    { id: 1, name: 'Alice' },
    { id: 2, name: 'Bob duplicate' },
];
const remote = [
    { id: 1, name: 'Remote Alice' },
    { id: 2, name: 'Remote Bob' },
];
const active = intersection(local, remote, account => account.id);

console.log(active.map(account => account.name)); // ['Bob', 'Alice']
console.log(active[0] === local[0]); // true
console.log(intersection([1, 1, 2], [1, 2, 2])); // [1, 2]
console.log(intersection([1], [])); // []
```
