# Public Type Specifications

[TOC]

## Purpose

These private packages verify the public TypeScript contracts of every LiteRT utility package and the `@litert/utils` bundle. The compiler checks the specifications; their code is never executed or emitted.

The specifications use the repository's TypeScript version, strict ESM/NodeNext resolution and declaration checking. They import built packages through their public `exports` paths, including nested bundle namespaces. They do not map imports directly to implementation source.

## Commands

Run commands from the repository root.

| Command | Purpose |
| --- | --- |
| `npm run build` | Build libraries, bundle and examples, then check all type specifications and export coverage. |
| `npm run typecheck:specs` | Build library declarations, then check all specification packages and coverage. |
| `npm run lint` | Lint libraries, bundle, type specifications and ESM examples. |
| `npm run update-license` | Maintain Apache-2.0 headers in libraries, bundle and type specifications. |
| `node --test packages/type-specs/test-kits/Coverage.test.mjs` | Check the repository-specific coverage tooling with isolated fixtures. |

After building library dependencies, one package can be checked directly with `npm run typecheck --prefix packages/type-specs/lib-array`.

## Layout

| Directory | Purpose |
| --- | --- |
| `bundle/` | Bundle root namespaces, public namespace subpaths and flat root exports. |
| `lib-<name>/` | Corresponding partial package's root and public subpaths. |
| `test-kits/` | Repository-specific compiler coordination and export/JSDoc coverage checks. |

Every specification package declares `private: true`, `type: module` and `license: Apache-2.0`. The container directory has no `package.json`, allowing Ottoia to discover its child packages. The shared [LICENSE](LICENSE) applies to all specifications and tools.

## Writing Cases

Each public module has matching `<Module>.index.ts` and `<Module>.path.ts` cases for its root and public subpath imports. Root-only APIs have only an `.index.ts` specification. The two import forms exercise equivalent contracts. Bundle specifications only verify that each root namespace and namespace subpath corresponds to the expected partial module, using module types and representative exports. Flat re-exports are compared with the originating partial exports. Detailed API contracts belong exclusively to `lib-<name>` and are not repeated in the bundle.

Each case is an exported named function beginning with `case`. Its multiline JSDoc describes the contract and expected type, followed by one `@covers <package-specifier>#<export-name>` line per tested public symbol. Partial-package nested namespaces use dotted symbol names. Bundle root namespaces use targets such as `@litert/utils#Array`; namespace subpaths use `@litert/utils/namespaces/Array#*` to identify the module itself. Every annotation must identify an existing public export or namespace module.

```ts
import * as Lib from '@litert/utils-array';
import { expectExactType } from '@litert/utils-test/functions/ExpectExactType';

/**
 * Preserve numeric elements when splitting an array into chunks.
 *
 * @covers @litert/utils-array#toChunks
 */
export function caseNumericChunks(): void {

    const chunks = Lib.toChunks([1, 2, 3], 2);
    expectExactType<number[][], typeof chunks>();

    // @ts-expect-error Chunk size must be numeric.
    Lib.toChunks([1, 2, 3], '2');
}
```

Use `expectType<Expected>(actual)` for assignability and `expectExactType<Expected, Actual>()` for exact type representation. These reusable APIs belong to `@litert/utils-test`. Write expected types independently, save call results before asserting them, and check each overload with actual calls. Do not derive the expected result from the API under test or use casts to conceal mismatches.

Specifications cover constructor arguments, public instance/static members, generic inference/defaults/constraints, constants, enum members and exported TypeScript types. Include valid combinations and representative rejected inputs using explained `@ts-expect-error` directives. Native assignments supplement assertion-helper self-tests.

The coverage tool checks entrypoints, export names and documented cases, verifies that each annotated export is referenced by its case, and rejects weakened compiler settings. Human review remains responsible for meaningful scenarios, all overloads and all public members. Preserve genuine failures; do not alter expected contracts to accommodate defects.

## Examples

[Usage examples](../examples/README.md) are separate `.ts`-only ESM demonstrations. They teach complete usage scenarios; import-route and type-compatibility coverage belongs here.
