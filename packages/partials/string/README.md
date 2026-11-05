# LiteRT/Utils - String

[![Strict TypeScript Checked](https://badgen.net/badge/TS/Strict "Strict TypeScript Checked")](https://www.typescriptlang.org)
[![npm version](https://img.shields.io/npm/v/@litert/utils-string.svg?colorB=brightgreen)](https://www.npmjs.com/package/@litert/utils-string "Stable Version")
[![License](https://img.shields.io/npm/l/@litert/utils-string.svg?maxAge=2592000?style=plastic)](https://github.com/litert/utils.js/blob/master/LICENSE)
[![node](https://img.shields.io/node/v/@litert/utils-string.svg?colorB=brightgreen)](https://nodejs.org/dist/latest-v8.x/)
[![GitHub issues](https://img.shields.io/github/issues/litert/utils.js.svg)](https://github.com/litert/utils.js/issues)
[![GitHub Releases](https://img.shields.io/github/release/litert/utils.js.svg)](https://github.com/litert/utils.js/releases "Stable Release")

The utility functions/classes/constants about string for JavaScript/TypeScript.

## Requirement

- TypeScript v5.0.0 (or newer)
- Node.js v22.0.0 (or newer)

## Installation

```sh
npm i @litert/utils-string --save
```

## Name Case Validation

Check whether a string uses uppercase or lowercase kebab case:

| Function | Description |
| --- | --- |
| [`isUpperKebabCase`](https://litert.org/projects/utils.js/en/api/namespaces/string/functions/isUpperKebabCase.html) | Checks `UPPER-KEBAB-CASE` format. |
| [`isLowerKebabCase`](https://litert.org/projects/utils.js/en/api/namespaces/string/functions/isLowerKebabCase.html) | Checks `lower-kebab-case` format. |

```ts
import * as StringUtils from '@litert/utils-string';

StringUtils.isUpperKebabCase('UPPER-KEBAB-CASE'); // true
StringUtils.isLowerKebabCase('lower-kebab-case'); // true
StringUtils.isLowerKebabCase('lower_snake_case'); // false
```

Names must start with an ASCII letter of the matching case. Digits are allowed
after the first letter, and segments are separated by single hyphens. Empty
strings, leading or trailing hyphens, and consecutive hyphens return `false`.

## Documentation

- [en-US](https://litert.org/projects/utils.js/en/api/namespaces/string/)

## License

This library is published under [Apache-2.0](https://github.com/litert/utils.js/blob/master/LICENSE) license.

## AI Disclaimer

This project may use AI tools to assist in documentation writing and inspiration for unit test cases, but all code is written and reviewed by human developers.
