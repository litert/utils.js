# Function: `isLowerKebabCase()`

Checks whether a string uses lowercase kebab case, such as `lower-kebab-case`.

Source: [NameCase.ts](https://github.com/litert/utils.js/blob/master/packages/partials/string/src/Functions/NameCase.ts#L84)

[TOC]

## Import

```ts
import { isLowerKebabCase } from '@litert/utils-string';
```

Also available from `@litert/utils-string/functions/NameCase` and through the
`String` namespace of `@litert/utils`:

```ts
import * as NameCases from '@litert/utils-string/functions/NameCase';
import { String as StringUtils } from '@litert/utils';

NameCases.isLowerKebabCase('lower-kebab-case'); // true
StringUtils.isLowerKebabCase('lower-kebab-case'); // true
```

## Signature

```ts
function isLowerKebabCase(text: string): boolean;
```

## Description

The string must start with an ASCII lowercase letter (`a`–`z`). The remaining
characters may be lowercase letters or digits, with single hyphens joining
nonempty segments. Later segments may start with a digit or contain only digits.
A single letter or word is also valid; a hyphen is not required.

Empty strings, uppercase letters, whitespace, underscores, and leading,
trailing, or consecutive hyphens are rejected. The string is tested as supplied,
without trimming or converting its case.

See also [`isUpperKebabCase()`](./isUpperKebabCase.md) for uppercase names.

## Parameters

### `text: string`

The string to test.

## Return Value

`true` if `text` is in `lower-kebab-case` format; `false` otherwise.

## Example

```ts
import { isLowerKebabCase } from '@litert/utils-string';

isLowerKebabCase('lower-kebab-case'); // true
isLowerKebabCase('a1-b2-c3');        // true
isLowerKebabCase('version-2');       // true
isLowerKebabCase('a');               // true
isLowerKebabCase('UPPER-KEBAB-CASE'); // false
isLowerKebabCase('lower_snake_case'); // false
isLowerKebabCase('1a-b2');           // false
isLowerKebabCase('a--b');            // false
isLowerKebabCase('a-');              // false
isLowerKebabCase('');                // false
```
