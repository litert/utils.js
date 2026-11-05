# Function `deduplicate`

Remove duplicate elements from an array.

The function returns a new array and does not change the input. Use `makeKey`
to identify duplicates by a property such as an account ID.

Basic value arrays may omit `makeKey`. For other element types, provide a
callback or pass `null`. With `null`, objects match only when they are the
same object.

[TOC]

> **Package:** `@litert/utils-array`
> **Source:** [packages/partials/array/src/Functions/Deduplicate.ts](https://github.com/litert/utils.js/blob/master/packages/partials/array/src/Functions/Deduplicate.ts)

## Import

```ts
import { deduplicate } from '@litert/utils-array';
// Or import the function subpath:
import { deduplicate as unique } from '@litert/utils-array/functions/Deduplicate';
// Or use the bundle namespace:
import * as LibUtils from '@litert/utils';
// LibUtils.Array.deduplicate(items)
```

---

## Signature

```ts
import type * as tT from '@litert/utils-ts-types';

// Overload 1 — for basic types (optional makeKey)
declare function deduplicate<T extends tT.IBasicType>(
    items: readonly T[],
    makeKey?: tT.IFunction<[value: T]>,
): T[];

// Other values: pass makeKey, or null to compare object instances.
declare function deduplicate<T extends tT.IAdvancedType>(
    items: readonly T[],
    makeKey: tT.IFunction<[value: T]> | null,
): T[];
```

`IBasicType` includes string, number, boolean, symbol, bigint, null and undefined.
`IAdvancedType` covers object, array, function and constructor values.
TypeScript allows `makeKey` to be omitted only for basic values. The function
does not check element types at runtime.

---

## Parameters

| Parameter | Type | Description |
| --- | --- | --- |
| `items` | `readonly T[]` | The array to deduplicate |
| `makeKey` | `((v: T) => unknown) \| null` | Returns the value used to identify duplicates. Omit for basic values, or pass `null` to compare the elements directly |

The callback can return any value. Elements that should match must produce the
same key. Values and keys are compared without converting their types: `1` does
not match `'1'`, `NaN` matches `NaN`, and `0` matches `-0`. Objects match only
when they are the same instance. Returning a new object for each element does
not make those keys equal, even if their properties match.

---

## Return Value

A new array of unique elements in the same order as the input. When `makeKey`
is supplied, only the first element with each key is kept. Without a callback,
both `0` and `-0` are returned as `0`. An empty input returns an empty array
without calling `makeKey`.

---

## Error Handling

The function checks arguments in the order below, even when the input is empty.
If a check fails, it throws a native `TypeError` with the listed message.

| Parameter | Requirement | Error message |
| --- | --- | --- |
| `items` | Must be an array | `items must be an array` |
| `makeKey` | Must be a function, `null` or `undefined` | `makeKey must be a function, null or undefined` |

Errors thrown by `makeKey` are passed to the caller. After validation, an empty
input returns `[]` without calling the callback.

---

## Function Type

The function has two overloads. Use `typeof deduplicate` to give a variable or
parameter the same function type.

```ts
import { deduplicate } from '@litert/utils-array';

const unique: typeof deduplicate = deduplicate;
```

---

## Scoped Types

### Type ~~`IDeduplicateFn`~~ (Deprecated)

> [!WARNING]
> `IDeduplicateFn` is retained for compatibility. Use `typeof deduplicate` for new code.

```ts
import type { IDeduplicateFn } from '@litert/utils-array';
// Also available from '@litert/utils-array/functions/Deduplicate'.
```

```ts
/**
 * @deprecated Use typeof deduplicate instead.
 */
type IDeduplicateFn = typeof deduplicate;
```

The alias preserves both function overloads and the original type import paths.

---

## Examples

```ts
import { deduplicate } from '@litert/utils-array';

// Basic types — no makeKey needed
console.log(deduplicate([1, 2, 2, 3, 1]));      // [1, 2, 3]
console.log(deduplicate(['a', 'b', 'a']));       // ['a', 'b']

// Object types — provide makeKey
const users = [
    { id: 1, name: 'Alice' },
    { id: 2, name: 'Bob' },
    { id: 1, name: 'Imported Alice' },
];
const unique = deduplicate(users, user => user.id);
console.log(unique.map(user => user.name));     // ['Alice', 'Bob']
console.log(unique[0] === users[0]);            // true

// Reference equality for objects (pass null)
const obj = { x: 1 };
console.log(deduplicate([obj, obj, { x: 1 }], null)); // [{ x: 1 }, { x: 1 }]
console.log(deduplicate([NaN, NaN])); // [NaN]
```
