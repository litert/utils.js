# Function `union`

Combine two arrays and remove duplicate elements.

Elements from `a` come first, followed by elements from `b` that do not already
have a matching value or key. The first matching element is kept. The function
does not change either input array.

[TOC]

Package: `@litert/utils-array`

Source: [Union.ts](https://github.com/litert/utils.js/blob/master/packages/partials/array/src/Functions/Union.ts)

## Import

```ts
import { union } from '@litert/utils-array';
// Or import the function subpath:
import { union as mergeUnique } from '@litert/utils-array/functions/Union';
// Or use the bundle namespace:
import * as LibUtils from '@litert/utils';
// LibUtils.Array.union(a, b)
```

## Signature

```ts
import type * as tT from '@litert/utils-ts-types';

// Basic values: makeKey may be omitted.
declare function union<T extends tT.IBasicType>(
    a: readonly T[],
    b: readonly T[],
    makeKey?: tT.IFunction<[value: T]>,
): T[];

// Other values: pass makeKey, or null to compare object instances.
declare function union<T>(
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

The first array. When several elements have the same value or key, the first
of those elements is kept. Elements from this array appear before any
additional elements from `b`.

### `b: readonly T[]`

The second array. Elements that have no match in `a` are added in their original
order, with duplicates removed.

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

A new array containing elements from both arrays, with duplicates removed.
The elements from `a` come first, followed by elements from `b` that have no
match in `a`. If one input is empty, duplicates are still removed from the
other. Object properties are not combined.

## Error Handling

The function checks arguments in the order below, even when both inputs are
empty. If a check fails, it throws a native `TypeError` with the listed message.

| Parameter | Requirement | Error message |
| --- | --- | --- |
| `a`, `b` | Both must be arrays | `a and b must be arrays` |
| `makeKey` | Must be a function, `null` or `undefined` | `makeKey must be a function, null or undefined` |

Errors thrown by `makeKey` are passed to the caller.

## Examples

```ts
import { union } from '@litert/utils-array';

// Merge imported contacts while giving existing contacts priority.
const existing = [
    { id: 2, name: 'Bob' },
    { id: 1, name: 'Alice' },
];
const imported = [
    { id: 1, name: 'Imported Alice' },
    { id: 3, name: 'Carol' },
    { id: 3, name: 'Carol duplicate' },
];
const contacts = union(existing, imported, contact => contact.id);

console.log(contacts.map(contact => contact.name)); // ['Bob', 'Alice', 'Carol']
console.log(contacts[1] === existing[1]); // true
console.log(union([3, 2, 2], [2, 1, 3])); // [3, 2, 1]
console.log(union([], [2, 2, 1])); // [2, 1]
```
