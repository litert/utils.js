# Function `expectExactType`

Checks that two explicitly supplied types match exactly during compilation.

Source: [ExpectExactType.ts](https://github.com/litert/utils.js/blob/master/packages/partials/test/src/Functions/ExpectExactType.ts#L47)

[TOC]

## Import

```ts
import { expectExactType } from '@litert/utils-test';
// Or: import { expectExactType } from '@litert/utils-test/functions/ExpectExactType';
// Bundle: import { Test } from '@litert/utils'; Test.expectExactType<Expected, Actual>();
// Namespace subpath: import { expectExactType } from '@litert/utils/namespaces/Test';
```

## Signature

```ts
function expectExactType<TExpected, TActual>(
    ...mismatch: IExactEqual<TExpected, TActual> extends true ? [] : [never]
): void;
```

`IExactEqual` represents the internal type comparison in the declaration.
Supply both type arguments and no value arguments. When the types differ, the compiler requires an argument of type `never`, so the normal empty call fails to compile.

## Parameters

| Parameter | Description |
| --- | --- |
| `TExpected` | An independently written expected type. |
| `TActual` | The actual type, typically `typeof result` or a public type being checked. |
| `mismatch` | An internal compilation guard. Do not pass value arguments. |

## Return Value

Returns `undefined` with the static type `void`. No runtime validation takes place.

## Type Checking

The comparison distinguishes `any`, `never`, `unknown`, literal widening, nullable unions, tuples, readonly properties and optional properties. Generic parameter names do not need to match.

Strict comparison can distinguish equivalent intersection representations or differently ordered overloads. Check each overload with representative accepted and rejected calls as well as any full callable-type assertion. `Parameters` and `ReturnType` alone do not inspect every overload. Unresolved conditional generic types may need concrete instantiations before the compiler can decide equality.

Use a written expected type rather than deriving both arguments from the same API. Omitting type arguments creates no useful expectation. Avoid casts that force a result into the expected type.

## Examples

```ts
import { expectExactType } from '@litert/utils-test';

const result = Promise.resolve(42);
expectExactType<Promise<number>, typeof result>();

// @ts-expect-error The inferred result is not Promise<string>.
expectExactType<Promise<string>, typeof result>();

expectExactType<any, any>();
expectExactType<never, never>();
// @ts-expect-error Any and unknown remain distinct.
expectExactType<any, unknown>();
```

These examples are compile-time checks. The function does not compare values or throw assertion errors.
