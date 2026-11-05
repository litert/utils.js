# LiteRT/Utils - Array

[TOC]

[![Strict TypeScript Checked](https://badgen.net/badge/TS/Strict "Strict TypeScript Checked")](https://www.typescriptlang.org)
[![npm version](https://img.shields.io/npm/v/@litert/utils-array.svg?colorB=brightgreen)](https://www.npmjs.com/package/@litert/utils-array "Stable Version")
[![License](https://img.shields.io/npm/l/@litert/utils-array.svg?maxAge=2592000?style=plastic)](https://github.com/litert/utils.js/blob/master/LICENSE)
[![node](https://img.shields.io/node/v/@litert/utils-array.svg?colorB=brightgreen)](https://nodejs.org/dist/latest-v8.x/)
[![GitHub issues](https://img.shields.io/github/issues/litert/utils.js.svg)](https://github.com/litert/utils.js/issues)
[![GitHub Releases](https://img.shields.io/github/release/litert/utils.js.svg)](https://github.com/litert/utils.js/releases "Stable Release")

This package provides functions for transforming arrays and comparing their contents.

The functions accept readonly arrays and do not change their inputs.

## Requirement

- TypeScript v5.0.0 (or newer)
- Node.js v22.0.0 (or newer)

## Installation

```sh
npm i @litert/utils-array --save
```

## Documentation

- [en-US](https://litert.org/projects/utils.js/en/api/namespaces/array/)

## Functions

| Function | Purpose |
| --- | --- |
| [`deduplicate`](https://litert.org/projects/utils.js/en/api/namespaces/array/functions/deduplicate.html) | Remove duplicate elements from an array. |
| [`diff`](https://litert.org/projects/utils.js/en/api/namespaces/array/functions/diff.html) | Return the elements in the first array but not the second, without duplicates. |
| [`equals`](https://litert.org/projects/utils.js/en/api/namespaces/array/functions/equals.html) | Check whether two arrays have the same elements in the same order. |
| [`intersection`](https://litert.org/projects/utils.js/en/api/namespaces/array/functions/intersection.html) | Return the elements shared by two arrays, without duplicates. |
| [`toChunks`](https://litert.org/projects/utils.js/en/api/namespaces/array/functions/toChunks.html) | Split an array into smaller arrays of a specified size. |
| [`toDict`](https://litert.org/projects/utils.js/en/api/namespaces/array/functions/toDict.html) | Convert an array into a dictionary. |
| [`union`](https://litert.org/projects/utils.js/en/api/namespaces/array/functions/union.html) | Combine two arrays and remove duplicate elements. |

## Quick Start

```ts
import * as UtilArray from '@litert/utils-array';

const localIds = [3, 2, 2, 1];
const remoteIds = [2, 4];

console.log(UtilArray.deduplicate(localIds)); // [3, 2, 1]
console.log(UtilArray.intersection(localIds, remoteIds)); // [2]
console.log(UtilArray.union(localIds, remoteIds)); // [3, 2, 1, 4]
console.log(UtilArray.diff(localIds, remoteIds)); // [3, 1]
console.log(UtilArray.equals([1, 2], [1, 2])); // true
console.log(UtilArray.equals([1, 2], [2, 1])); // false

const existing = [{ id: 1, name: 'Alice' }];
const imported = [{ id: 1, name: 'Imported Alice' }, { id: 2, name: 'Bob' }];
const contacts = UtilArray.union(existing, imported, contact => contact.id);
console.log(contacts.map(contact => contact.name)); // ['Alice', 'Bob']
```

For `deduplicate`, `intersection`, `union` and `diff`, a `makeKey` callback can
identify matching elements by a property such as an account ID. `equals` uses
a boolean `compare(x, y)` callback to compare elements at the same position;
lengths and order must match.

Basic values may omit the callback. For other element types, provide a callback
or pass `null`. With `null`, objects match only when they are the same object.
Without a callback, values are compared without converting types: `1` does not match
`'1'`, `NaN` matches `NaN`, and `0` matches `-0`. Keys returned by `makeKey` follow
the same rules.

These five functions check that the inputs are arrays, then check the callback,
before handling empty inputs or different lengths. Invalid arguments throw a
native `TypeError`. Each API page lists the checks and error messages.

Each function is also available through its documented public subpath and
through `Array` on the `@litert/utils` bundle. The deprecated `IDeduplicateFn`
type remains available as an alias for `typeof deduplicate`.

## License

This library is published under [Apache-2.0](https://github.com/litert/utils.js/blob/master/LICENSE) license.

## AI Disclaimer

This project may use AI tools to assist in documentation writing and inspiration for unit test cases, but all code is written and reviewed by human developers.
