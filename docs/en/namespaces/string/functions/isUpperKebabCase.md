# Function: `isUpperKebabCase()`

Checks whether a string uses uppercase kebab case, such as `UPPER-KEBAB-CASE`.

Source: [NameCase.ts](https://github.com/litert/utils.js/blob/master/packages/partials/string/src/Functions/NameCase.ts#L69)

[TOC]

## Import

```ts
import { isUpperKebabCase } from '@litert/utils-string';
```

Also available from `@litert/utils-string/functions/NameCase` and through the
`String` namespace of `@litert/utils`:

```ts
import * as NameCases from '@litert/utils-string/functions/NameCase';
import { String as StringUtils } from '@litert/utils';

NameCases.isUpperKebabCase('UPPER-KEBAB-CASE'); // true
StringUtils.isUpperKebabCase('UPPER-KEBAB-CASE'); // true
```

## Signature

```ts
function isUpperKebabCase(text: string): boolean;
```

## Description

The string must start with an ASCII uppercase letter (`A`–`Z`). The remaining
characters may be uppercase letters or digits, with single hyphens joining
nonempty segments. Later segments may start with a digit or contain only digits.
A single letter or word is also valid; a hyphen is not required.

Empty strings, lowercase letters, whitespace, underscores, and leading,
trailing, or consecutive hyphens are rejected. The string is tested as supplied,
without trimming or converting its case.

See also [`isLowerKebabCase()`](./isLowerKebabCase.md) for lowercase names.

## Parameters

### `text: string`

The string to test.

## Return Value

`true` if `text` is in `UPPER-KEBAB-CASE` format; `false` otherwise.

## Example

```ts
import { isUpperKebabCase } from '@litert/utils-string';

isUpperKebabCase('UPPER-KEBAB-CASE'); // true
isUpperKebabCase('A1-B2-C3');        // true
isUpperKebabCase('VERSION-2');       // true
isUpperKebabCase('A');               // true
isUpperKebabCase('lower-kebab-case'); // false
isUpperKebabCase('UPPER_SNAKE_CASE'); // false
isUpperKebabCase('1A-B2');           // false
isUpperKebabCase('A--B');            // false
isUpperKebabCase('A-');              // false
isUpperKebabCase('');                // false
```
