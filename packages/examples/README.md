# Utility usage examples

[TOC]

These examples teach practical API usage and verify the public exports of each
utility package. Each function, class, and primary type utility has a standalone
`.ts` / `.mts` pair. Supporting types, errors, constants, and enums appear in the
scenarios that use them.

## Build and run

Use the repository's existing Ottoia workspace links and installed dependencies.
From the repository root:

```sh
npm run build --prefix packages/examples
npm run typecheck --prefix packages/examples
npm run lint --prefix packages/examples
npm run examples --prefix packages/examples
npm run example:array --prefix packages/examples
```

`examples` and `example:<library>` build before running. The batch runner executes
every compiled CommonJS `.js` and ES module `.mjs` file in a separate process.
It checks source pairing and build output, reports failures, and returns a
nonzero exit status if any example fails. Each process has a 30-second timeout.
The `test` examples run with Node's built-in test runner.

To run one example after building, use its compiled path from the repository root:

```sh
node --experimental-require-module packages/examples/app/array/Function.Deduplicate.js
node packages/examples/app/array/Function.Deduplicate.mjs
node --test packages/examples/app/test/Function.AutoTick.mjs
```

The examples package uses NodeNext with `type: commonjs`: `.ts` compiles to
CommonJS and `.mts` compiles to ES modules. The utility packages themselves use
ES modules. Node 22.6 needs `--experimental-require-module` for the CommonJS
examples; the batch runner supplies this flag. Validation was performed on
Node 24.22.1.

## Import patterns

Each applicable example uses the subpackage root, its public subpath, and the
bundle root. For example:

```ts
import * as UtilArray from '@litert/utils-array';
import { deduplicate } from '@litert/utils-array/functions/Deduplicate';
import * as LibUtils from '@litert/utils';

const productCodes = ['book', 'pen', 'book'];
console.log(UtilArray.deduplicate(productCodes));
console.log(deduplicate(productCodes));
console.log(LibUtils.Array.deduplicate(productCodes));
```

Only paths declared in each package's `exports` are used. Some supporting
exports and all `@litert/utils-ts-types` exports have no public subpath; their
examples use the subpackage and bundle roots. Type-only examples use `import type`;
supporting types use the existing package namespace imports. Compilation verifies
both through meaningful annotations and constraints.
The paired files contain the same scenario and do not import each other.

The concurrency package is named `@litert/concurrent`. Number conversion is
exposed through `UtilNumber.Units` and `LibUtils.Number.Units`. Flow-control
functions and `ts-types` utilities are flat exports of `LibUtils`.

## Example index

There are 106 example pairs across 10 subpackages.
The tables list the primary API and any additional exports demonstrated alongside
it. Deprecated public aliases remain demonstrated with replacement
guidance in their source files.

| Library | Package | Example pairs |
| --- | --- | --- |
| [array](#array) | `@litert/utils-array` | 7 |
| [async](#async) | `@litert/utils-async` | 15 |
| [concurrent](#concurrent) | `@litert/concurrent` | 16 |
| [flow-control](#flow-control) | `@litert/utils-flow-control` | 2 |
| [network](#network) | `@litert/utils-network` | 6 |
| [number](#number) | `@litert/utils-number` | 2 |
| [object](#object) | `@litert/utils-object` | 11 |
| [string](#string) | `@litert/utils-string` | 25 |
| [test](#test) | `@litert/utils-test` | 3 |
| [ts-types](#ts-types) | `@litert/utils-ts-types` | 19 |

### array

Deduplicate imported contacts, find shared, merged and remaining contact lists,
compare ordered invoice lines, split delivery batches, and build lookup dictionaries.

| API | CommonJS source | ES module source | Supporting exports |
| --- | --- | --- | --- |
| `deduplicate` | [.ts](src/array/Function.Deduplicate.ts) | [.mts](src/array/Function.Deduplicate.mts) | `IDeduplicateFn` (deprecated; use `typeof deduplicate`) |
| `diff` | [.ts](src/array/Function.Diff.ts) | [.mts](src/array/Function.Diff.mts) | — |
| `equals` | [.ts](src/array/Function.Equals.ts) | [.mts](src/array/Function.Equals.mts) | — |
| `intersection` | [.ts](src/array/Function.Intersection.ts) | [.mts](src/array/Function.Intersection.mts) | — |
| `toChunks` | [.ts](src/array/Function.ToChunks.ts) | [.mts](src/array/Function.ToChunks.mts) | — |
| `toDict` | [.ts](src/array/Function.ToDict.ts) | [.mts](src/array/Function.ToDict.mts) | — |
| `union` | [.ts](src/array/Function.Union.ts) | [.mts](src/array/Function.Union.mts) | — |

### async

Run background notifications, retry operations, and handle timeouts and cancellation.

| API | CommonJS source | ES module source | Supporting exports |
| --- | --- | --- | --- |
| `AbortTimeoutController` | [.ts](src/async/Class.AbortTimeoutController.ts) | [.mts](src/async/Class.AbortTimeoutController.mts) | `E_ABORTED` |
| `BackgroundRunner` | [.ts](src/async/Class.BackgroundRunner.ts) | [.mts](src/async/Class.BackgroundRunner.mts) | `IBackgroundRunnerEvents`, `IBackgroundRunnerOptions`, `DEFAULT_BG_RUNNER_WAIT_FN` |
| `FiberController` | [.ts](src/async/Class.FiberController.ts) | [.mts](src/async/Class.FiberController.mts) | `IFiberContext`, `IFiberExecution`, `IFiberOptions`, `E_FIBER_EXITED` |
| `PromiseController` | [.ts](src/async/Class.PromiseController.ts) | [.mts](src/async/Class.PromiseController.mts) | `E_TIMEOUT`, `IPromiseResolver`, `IPromiseRejecter` |
| `autoRetry` | [.ts](src/async/Function.AutoRetry.ts) | [.mts](src/async/Function.AutoRetry.mts) | `DEFAULT_BEFORE_RETRY`, `IBeforeRetryCallback`, `IRetryOptions`, `IRetryContext`, `E_ABORTED` |
| `compositeRetryDelayGenerator` | [.ts](src/async/Function.CompositeRetryDelayGenerator.ts) | [.mts](src/async/Function.CompositeRetryDelayGenerator.mts) | `IRetryDelayGenerator`, `IRetryDelayOptions` |
| `createExponentialBackoffDelayGenerator` | [.ts](src/async/Function.CreateExponentialBackoffDelayGenerator.ts) | [.mts](src/async/Function.CreateExponentialBackoffDelayGenerator.mts) | `IRetryDelayGenerator` |
| `equalJitter` | [.ts](src/async/Function.EqualJitter.ts) | [.mts](src/async/Function.EqualJitter.mts) | `IRetryDelayJitterFunction` |
| `fullJitter` | [.ts](src/async/Function.FullJitter.ts) | [.mts](src/async/Function.FullJitter.mts) | `IRetryDelayJitterFunction` |
| `sleep` | [.ts](src/async/Function.Sleep.ts) | [.mts](src/async/Function.Sleep.mts) | — |
| `sleepUntil` | [.ts](src/async/Function.SleepUntil.ts) | [.mts](src/async/Function.SleepUntil.mts) | `E_ABORTED` |
| `withAbortSignal` | [.ts](src/async/Function.WithAbortSignal.ts) | [.mts](src/async/Function.WithAbortSignal.mts) | `IWithAbortSignalOptions`, `E_ABORTED` |
| `withTimeout` | [.ts](src/async/Function.WithTimeout.ts) | [.mts](src/async/Function.WithTimeout.mts) | `IWithTimeoutOptions`, `IAsyncErrorContext`, `E_TIMEOUT` |

### concurrent

Coordinate job batches, rate limits, circuit breakers, and shared resources.

| API | CommonJS source | ES module source | Supporting exports |
| --- | --- | --- | --- |
| `BatchBuffer` | [.ts](src/concurrent/Class.BatchBuffer.ts) | [.mts](src/concurrent/Class.BatchBuffer.mts) | `IBatchBufferOptions` |
| `CircuitBreaker` | [.ts](src/concurrent/Class.CircuitBreaker.ts) | [.mts](src/concurrent/Class.CircuitBreaker.mts) | `ICircuitBreakerEvents`, `ICircuitBreakerOptionsLegacy`, `ICircuitBreakerOptions` |
| `ConcurrentRunner` | [.ts](src/concurrent/Class.ConcurrentRunner.ts) | [.mts](src/concurrent/Class.ConcurrentRunner.mts) | `IConcurrentRunnerOptions`, `IConcurrentRunOptions`, `IConcurrentRunnerTaskContext`, `IConcurrentTask`, `ConcurrentRunner.REJECT_ON_FULL`, `ConcurrentRunner.NO_WAIT_TIMEOUT`, `ConcurrentRunner.UNLIMITED_QUEUE_DEPTH`, `E_CONCURRENCY_LIMITED`, `E_INVALID_CONCURRENT_RUNNER_INPUT`, `E_INVALID_CONCURRENT_RUNNER_OPTIONS` |
| `CountingRateLimiter` | [.ts](src/concurrent/Class.CountingRateLimiter.ts) | [.mts](src/concurrent/Class.CountingRateLimiter.mts) | `ICountingRateLimiterOptions`, `ISyncRateLimiter`, `E_RATE_LIMITED` |
| `DebounceController` | [.ts](src/concurrent/Class.DebounceController.ts) | [.mts](src/concurrent/Class.DebounceController.mts) | `IDebouncingFunction`, `IDebounceOptions`, `IDebounceControllerEvents` |
| `ErrorRateCircuitBreakerCounter` | [.ts](src/concurrent/Class.ErrorRateCircuitBreakerCounter.ts) | [.mts](src/concurrent/Class.ErrorRateCircuitBreakerCounter.mts) | `ICircuitBreakerCounter`, `IErrorRateCircuitBreakerCounterOptions`, `ICounter` |
| `FiberPool` | [.ts](src/concurrent/Class.FiberPool.ts) | [.mts](src/concurrent/Class.FiberPool.mts) | `IFiberPoolOptions`, `IFiberPoolEvents`, `DEFAULT_MIN_IDLE_FIBERS`, `DEFAULT_MAX_IDLE_FIBERS`, `DEFAULT_IDLE_TIMEOUT`, `DEFAULT_WAIT_TIMEOUT`, `DEFAULT_MAX_WAITS`, `IFiberFunction`, `IRunOptions` |
| `LeakyBucketRateLimiter` | [.ts](src/concurrent/Class.LeakyBucketRateLimiter.ts) | [.mts](src/concurrent/Class.LeakyBucketRateLimiter.mts) | `ILeakyBucketRateLimiterOptions`, `IAsyncRateLimiter` |
| `LeakyBucketRateLimiterManager` | [.ts](src/concurrent/Class.LeakyBucketRateLimiterManager.ts) | [.mts](src/concurrent/Class.LeakyBucketRateLimiterManager.mts) | `ILeakyBucketRateLimiterManagerOptions`, `IAsyncRateLimiterManager` |
| `LegacyCircuitBreakerCounter` | [.ts](src/concurrent/Class.LegacyCircuitBreakerCounter.ts) | [.mts](src/concurrent/Class.LegacyCircuitBreakerCounter.mts) | `ICircuitBreakerCounter` |
| `ManualBreaker` | [.ts](src/concurrent/Class.ManualBreaker.ts) | [.mts](src/concurrent/Class.ManualBreaker.mts) | `IManualBreakerEvents`, `ISimpleFn`, `IBreaker`, `E_BREAKER_OPENED` |
| `MemoryMutex` | [.ts](src/concurrent/Class.MemoryMutex.ts) | [.mts](src/concurrent/Class.MemoryMutex.mts) | `E_LOCK_FAILED`, `IMemoryMutexOptions` |
| `SlideWindowCounter` | [.ts](src/concurrent/Class.SlideWindowCounter.ts) | [.mts](src/concurrent/Class.SlideWindowCounter.mts) | `ISlideWindowCounterOptions`, `ICounter` |
| `ThrottleController` | [.ts](src/concurrent/Class.ThrottleController.ts) | [.mts](src/concurrent/Class.ThrottleController.mts) | — |
| `TokenBucketRateLimiter` | [.ts](src/concurrent/Class.TokenBucketRateLimiter.ts) | [.mts](src/concurrent/Class.TokenBucketRateLimiter.mts) | `ITokenBucketRateLimiterOptions`, `ISyncRateLimiter` |
| `TokenBucketRateLimiterManager` | [.ts](src/concurrent/Class.TokenBucketRateLimiterManager.ts) | [.mts](src/concurrent/Class.TokenBucketRateLimiterManager.mts) | `ITokenBucketRateLimiterManagerOptions`, `ISyncRateLimiterManager` |

### flow-control

Choose validated defaults and handle synchronous or asynchronous failures.

| API | CommonJS source | ES module source | Supporting exports |
| --- | --- | --- | --- |
| `tryCatch` | [.ts](src/flow-control/Function.TryCatch.ts) | [.mts](src/flow-control/Function.TryCatch.mts) | `ITryCatchOptions`, `ITryCatchResult` |
| `useValueOr` | [.ts](src/flow-control/Function.UseValueOr.ts) | [.mts](src/flow-control/Function.UseValueOr.mts) | — |

### network

Validate configured addresses and convert IPv6 addresses for protocol processing.

| API | CommonJS source | ES module source | Supporting exports |
| --- | --- | --- | --- |
| `isValidIPv4Address` | [.ts](src/network/Function.IsValidIPv4Address.ts) | [.mts](src/network/Function.IsValidIPv4Address.mts) | — |
| `isValidIPv6Address` | [.ts](src/network/Function.IsValidIPv6Address.ts) | [.mts](src/network/Function.IsValidIPv6Address.mts) | — |
| `isValidMacAddress` | [.ts](src/network/Function.IsValidMacAddress.ts) | [.mts](src/network/Function.IsValidMacAddress.mts) | — |
| `normalizeIPv6Address` | [.ts](src/network/Function.NormalizeIPv6Address.ts) | [.mts](src/network/Function.NormalizeIPv6Address.mts) | — |
| `parseIPv6Address` | [.ts](src/network/Function.ParseIPv6Address.ts) | [.mts](src/network/Function.ParseIPv6Address.mts) | — |
| `parseIPv6AddressToUInt16Array` | [.ts](src/network/Function.ParseIPv6AddressToUInt16Array.ts) | [.mts](src/network/Function.ParseIPv6AddressToUInt16Array.mts) | — |

### number

Generate bounded retry delays and convert storage sizes and durations.

| API | CommonJS source | ES module source | Supporting exports |
| --- | --- | --- | --- |
| `Units.UnitConverter` | [.ts](src/number/Class.UnitConverter.ts) | [.mts](src/number/Class.UnitConverter.mts) | `Units.IUnit`, `Units.IUnitConverterOptions` |
| `randomBetween` | [.ts](src/number/Function.RandomBetween.ts) | [.mts](src/number/Function.RandomBetween.mts) | — |

### object

Select, merge, freeze, and inspect application objects and nested configuration.

| API | CommonJS source | ES module source | Supporting exports |
| --- | --- | --- | --- |
| `PropertyPathParser` | [.ts](src/object/Class.PropertyPathParser.ts) | [.mts](src/object/Class.PropertyPathParser.mts) | — |
| `copyProperties` | [.ts](src/object/Function.CopyProperties.ts) | [.mts](src/object/Function.CopyProperties.mts) | — |
| `deepFreeze` | [.ts](src/object/Function.DeepFreeze.ts) | [.mts](src/object/Function.DeepFreeze.mts) | — |
| `deepMerge` | [.ts](src/object/Function.DeepMerge.ts) | [.mts](src/object/Function.DeepMerge.mts) | `IMergeArray`, `IMergeObject`, `IDeepMergeOptions` |
| `getConstructor` | [.ts](src/object/Function.GetConstructor.ts) | [.mts](src/object/Function.GetConstructor.mts) | — |
| `getPropertyByPath` | [.ts](src/object/Function.GetPropertyByPath.ts) | [.mts](src/object/Function.GetPropertyByPath.mts) | `IGetPropertyByPathOptions` |
| `getPropertyNames` | [.ts](src/object/Function.GetPropertyNames.ts) | [.mts](src/object/Function.GetPropertyNames.mts) | — |
| `hasProperties` | [.ts](src/object/Function.HasProperties.ts) | [.mts](src/object/Function.HasProperties.mts) | — |
| `isClassConstructor` | [.ts](src/object/Function.IsClassConstructor.ts) | [.mts](src/object/Function.IsClassConstructor.mts) | — |
| `isSubclassOf` | [.ts](src/object/Function.IsSubclassOf.ts) | [.mts](src/object/Function.IsSubclassOf.mts) | — |
| `pickProperties` | [.ts](src/object/Function.PickProperties.ts) | [.mts](src/object/Function.PickProperties.mts) | — |

### string

Parse configuration and units, normalize text, validate names, and escape output.

| API | CommonJS source | ES module source | Supporting exports |
| --- | --- | --- | --- |
| `UnitParser` | [.ts](src/string/Class.UnitParser.ts) | [.mts](src/string/Class.UnitParser.mts) | `IUnitInfo`, `IUnitParserOptions`, `IUnitParserResult` |
| `WildcardCompiler` | [.ts](src/string/Class.WildcardCompiler.ts) | [.mts](src/string/Class.WildcardCompiler.mts) | `IWildcardCompilerOptions` |
| `htmlEscape` | [.ts](src/string/Function.HtmlEscape.ts) | [.mts](src/string/Function.HtmlEscape.mts) | — |
| `includeEvilSpaceChars` | [.ts](src/string/Function.IncludeEvilSpaceChars.ts) | [.mts](src/string/Function.IncludeEvilSpaceChars.mts) | — |
| `includeEvilWhitespaceChars` | [.ts](src/string/Function.IncludeEvilWhitespaceChars.ts) | [.mts](src/string/Function.IncludeEvilWhitespaceChars.mts) | — |
| `isEmailAddress` | [.ts](src/string/Function.IsEmailAddress.ts) | [.mts](src/string/Function.IsEmailAddress.mts) | `IEmailValidationOptions` |
| `isLowerCamelCase` | [.ts](src/string/Function.IsLowerCamelCase.ts) | [.mts](src/string/Function.IsLowerCamelCase.mts) | — |
| `isLowerKebabCase` | [.ts](src/string/Function.IsLowerKebabCase.ts) | [.mts](src/string/Function.IsLowerKebabCase.mts) | — |
| `isLowerSnakeCase` | [.ts](src/string/Function.IsLowerSnakeCase.ts) | [.mts](src/string/Function.IsLowerSnakeCase.mts) | — |
| `isPascalCase` | [.ts](src/string/Function.IsPascalCase.ts) | [.mts](src/string/Function.IsPascalCase.mts) | — |
| `isUpperCamelCase` | [.ts](src/string/Function.IsUpperCamelCase.ts) | [.mts](src/string/Function.IsUpperCamelCase.mts) | — |
| `isUpperKebabCase` | [.ts](src/string/Function.IsUpperKebabCase.ts) | [.mts](src/string/Function.IsUpperKebabCase.mts) | — |
| `isUpperSnakeCase` | [.ts](src/string/Function.IsUpperSnakeCase.ts) | [.mts](src/string/Function.IsUpperSnakeCase.mts) | — |
| `parseBooleanValue` | [.ts](src/string/Function.ParseBooleanValue.ts) | [.mts](src/string/Function.ParseBooleanValue.mts) | `IParseBooleanValueOptions`, `DEFAULT_BOOLEAN_VALUE_MAPPINGS` |
| `parseKeyValue` | [.ts](src/string/Function.ParseKeyValue.ts) | [.mts](src/string/Function.ParseKeyValue.mts) | `IParseKeyValueOptions` |
| `random` | [.ts](src/string/Function.Random.ts) | [.mts](src/string/Function.Random.mts) | `ERandomStringCharset`, `DEFAULT_RANDOM_CHARSET` |
| `regexpEscape` | [.ts](src/string/Function.RegexpEscape.ts) | [.mts](src/string/Function.RegexpEscape.mts) | — |
| `replaceEvilSpaceChars` | [.ts](src/string/Function.ReplaceEvilSpaceChars.ts) | [.mts](src/string/Function.ReplaceEvilSpaceChars.mts) | — |
| `replaceEvilWhitespaceChars` | [.ts](src/string/Function.ReplaceEvilWhitespaceChars.ts) | [.mts](src/string/Function.ReplaceEvilWhitespaceChars.mts) | — |
| `splitIntoLines` | [.ts](src/string/Function.SplitIntoLines.ts) | [.mts](src/string/Function.SplitIntoLines.mts) | — |
| `toChunks` | [.ts](src/string/Function.ToChunks.ts) | [.mts](src/string/Function.ToChunks.mts) | — |
| `toChunksBackward` | [.ts](src/string/Function.ToChunksBackward.ts) | [.mts](src/string/Function.ToChunksBackward.mts) | — |
| `toMacString` | [.ts](src/string/Function.ToMacString.ts) | [.mts](src/string/Function.ToMacString.mts) | — |
| `toUnixString` | [.ts](src/string/Function.ToUnixString.ts) | [.mts](src/string/Function.ToUnixString.mts) | — |
| `toWindowsString` | [.ts](src/string/Function.ToWindowsString.ts) | [.mts](src/string/Function.ToWindowsString.mts) | — |

### test

Use Node test contexts to drive mocked timers and temporarily configure environment variables.

| API | CommonJS source | ES module source | Supporting exports |
| --- | --- | --- | --- |
| `autoTick` | [.ts](src/test/Function.AutoTick.ts) | [.mts](src/test/Function.AutoTick.mts) | — |
| `autoTickMs` | [.ts](src/test/Function.AutoTickMs.ts) | [.mts](src/test/Function.AutoTickMs.mts) | `IAutoTickMsOptions` |
| `withEnv` | [.ts](src/test/Function.WithEnv.ts) | [.mts](src/test/Function.WithEnv.mts) | — |

### ts-types

Apply each public type utility to application values, callbacks, configuration, or registries.

| API | CommonJS source | ES module source | Supporting exports |
| --- | --- | --- | --- |
| `UtilityError` | [.ts](src/ts-types/Class.UtilityError.ts) | [.mts](src/ts-types/Class.UtilityError.mts) | — |
| `IAdvancedType` | [.ts](src/ts-types/Type.IAdvancedType.ts) | [.mts](src/ts-types/Type.IAdvancedType.mts) | — |
| `IAsyncFunction` | [.ts](src/ts-types/Type.IAsyncFunction.ts) | [.mts](src/ts-types/Type.IAsyncFunction.mts) | — |
| `IBasicType` | [.ts](src/ts-types/Type.IBasicType.ts) | [.mts](src/ts-types/Type.IBasicType.mts) | — |
| `IConstructor` | [.ts](src/ts-types/Type.IConstructor.ts) | [.mts](src/ts-types/Type.IConstructor.mts) | — |
| `IDeepPartial` | [.ts](src/ts-types/Type.IDeepPartial.ts) | [.mts](src/ts-types/Type.IDeepPartial.mts) | — |
| `IDeepReadonly` | [.ts](src/ts-types/Type.IDeepReadonly.ts) | [.mts](src/ts-types/Type.IDeepReadonly.mts) | — |
| `IDict` | [.ts](src/ts-types/Type.IDict.ts) | [.mts](src/ts-types/Type.IDict.mts) | — |
| `IElementOfArray` | [.ts](src/ts-types/Type.IElementOfArray.ts) | [.mts](src/ts-types/Type.IElementOfArray.mts) | — |
| `IFunction` | [.ts](src/ts-types/Type.IFunction.ts) | [.mts](src/ts-types/Type.IFunction.mts) | — |
| `IInstanceOf` | [.ts](src/ts-types/Type.IInstanceOf.ts) | [.mts](src/ts-types/Type.IInstanceOf.mts) | — |
| `IMaybeArray` | [.ts](src/ts-types/Type.IMaybeArray.ts) | [.mts](src/ts-types/Type.IMaybeArray.mts) | — |
| `IMaybeAsync` | [.ts](src/ts-types/Type.IMaybeAsync.ts) | [.mts](src/ts-types/Type.IMaybeAsync.mts) | — |
| `IMaybeVoid` | [.ts](src/ts-types/Type.IMaybeVoid.ts) | [.mts](src/ts-types/Type.IMaybeVoid.mts) | — |
| `INullable` | [.ts](src/ts-types/Type.INullable.ts) | [.mts](src/ts-types/Type.INullable.mts) | — |
| `IObject` | [.ts](src/ts-types/Type.IObject.ts) | [.mts](src/ts-types/Type.IObject.mts) | — |
| `IToPromise` | [.ts](src/ts-types/Type.IToPromise.ts) | [.mts](src/ts-types/Type.IToPromise.mts) | — |
| `IfIsAny` | [.ts](src/ts-types/Type.IfIsAny.ts) | [.mts](src/ts-types/Type.IfIsAny.mts) | — |
| `IfIsNever` | [.ts](src/ts-types/Type.IfIsNever.ts) | [.mts](src/ts-types/Type.IfIsNever.mts) | — |
