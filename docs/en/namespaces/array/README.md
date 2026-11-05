# Namespace `Array`

[TOC]

Package: `@litert/utils-array`

The Array namespace provides functions for transforming arrays and comparing their contents.

## Install

Install the array package:

```bash
npm i @litert/utils-array
```

Or install the full bundle:

```bash
npm i @litert/utils
```

Access the functions through the bundle's `Array` namespace:

```ts
import * as LibUtils from '@litert/utils';
console.log(LibUtils.Array.deduplicate([1, 2, 2])); // [1, 2]

// or
import { Array as LibArray } from '@litert/utils';
console.log(LibArray.equals([1, 2], [1, 2])); // true
```

`deduplicate`, `intersection`, `union` and `diff` return new arrays without
duplicates. A `makeKey` callback can identify matching elements by a property
such as an account ID. `equals` uses a boolean `compare(x, y)` callback to compare
elements at the same position, and requires matching lengths and order. These
functions accept readonly arrays and do not change their inputs.

Basic values may omit the callback. For other element types, pass a callback or
`null` to compare objects by whether they are the same instance. Without a
callback, values are compared without converting types: `1` does not match
`'1'`, `NaN` matches `NaN`, and `0` matches `-0`. Keys returned by `makeKey` follow
the same rules.

These five functions check that the inputs are arrays, then check the callback,
before handling empty inputs or different lengths. Invalid arguments throw a
native `TypeError`. Each API page lists the checks and error messages.

## Functions

| Function | Description |
| --- | --- |
| [`deduplicate`](./functions/deduplicate.md) | Remove duplicate elements from an array. |
| [`diff`](./functions/diff.md) | Return the elements in the first array but not the second, without duplicates. |
| [`equals`](./functions/equals.md) | Check whether two arrays have the same elements in the same order. |
| [`intersection`](./functions/intersection.md) | Return the elements shared by two arrays, without duplicates. |
| [`toChunks`](./functions/toChunks.md) | Split an array into smaller arrays of a specified size. |
| [`toDict`](./functions/toDict.md) | Convert an array into a dictionary. |
| [`union`](./functions/union.md) | Combine two arrays and remove duplicate elements. |
