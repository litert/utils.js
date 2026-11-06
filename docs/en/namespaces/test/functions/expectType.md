# Function `expectType`

Checks that a value is assignable to an explicitly supplied expected type during compilation.

Source: [ExpectType.ts](https://github.com/litert/utils.js/blob/master/packages/partials/test/src/Functions/ExpectType.ts#L34)

[TOC]

## Import

```ts
import { expectType } from '@litert/utils-test';
// Or: import { expectType } from '@litert/utils-test/functions/ExpectType';
// Bundle: import { Test } from '@litert/utils'; Test.expectType<Expected>(value);
// Namespace subpath: import { expectType } from '@litert/utils/namespaces/Test';
```

## Signature

```ts
function expectType<TExpected>(actual: TExpected): void;
```

## Parameters

| Parameter | Description |
| --- | --- |
| `TExpected` | The expected type. Supply it explicitly. |
| `actual` | A value that must be assignable to `TExpected`. |

## Return Value

Returns `undefined` with the static type `void`. The function performs no runtime validation or mutation.

## Type Checking

Assignment rules allow narrower values, additional object properties, `any` and `never` in many positions. Use [`expectExactType`](./expectExactType.md) when a result must have precisely the written type.

Save an API result in a variable before checking it. Passing a call expression directly can let `TExpected` influence the original call through contextual typing. Omitting the type argument only infers the value's own type and does not establish an independent expectation.

## Examples

```ts
import { expectType } from '@litert/utils-test';

interface IInvoiceSummary {
    total: number;
    currency: string;
}

const summary = { total: 125, currency: 'USD', invoiceCount: 3 };
expectType<IInvoiceSummary>(summary);

// @ts-expect-error A numeric total cannot be assigned to a string.
expectType<string>(summary.total);
```

The assertion checks the relationship during compilation. Validate untrusted runtime data separately before treating it as an invoice.
