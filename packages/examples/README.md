# Utility usage examples

[TOC]

These examples teach practical usage of the utility packages. Each primary
function, class or type utility has one `.ts` ESM scenario. Supporting types,
errors, constants and enums appear where they help explain that scenario.
Public export coverage and type compatibility checks belong in
`packages/type-specs`.

## Build and run

Use the repository's Ottoia workspace links and installed dependencies.
From the repository root:

```sh
npm run build --prefix packages/examples
npm run typecheck --prefix packages/examples
npm run lint --prefix packages/examples
npm run examples --prefix packages/examples
npm run example:array --prefix packages/examples
```

The examples package uses NodeNext with `type: module`: `.ts` compiles to ESM
`.js`. `examples` and `example:<library>` build before running. The batch runner
executes each compiled example in a separate process with a 30-second timeout,
reports failures and returns a nonzero exit status if any example fails.
The test-utility examples use Node's built-in test runner to demonstrate their
normal `TestContext` usage.

To run one example after building:

```sh
node packages/examples/app/array/Function.Deduplicate.js
node --test packages/examples/app/test/Function.AutoTick.js
```

## Import patterns

Each scenario chooses a clear public import rather than repeating the same work
through package roots, subpaths and bundle namespaces. For example:

```ts
import * as UtilArray from '@litert/utils-array';

const productCodes = ['book', 'pen', 'book'];
console.log(UtilArray.deduplicate(productCodes));
```

Static types use `import type`. The concurrency package is named
`@litert/concurrent`, and number conversion is available under `UtilNumber.Units`.
The examples focus on meaningful inputs, observable results and finite resource
lifetimes. They are private workspace material and are never published.

## Example index

There are 108 ESM examples across 10 subpackages.
The tables list the primary API and any additional exports demonstrated alongside
it. Deprecated public aliases remain demonstrated with replacement
guidance in their source files.

| Library | Package | Examples |
| --- | --- | --- |
| [array](#array) | `@litert/utils-array` | 7 |
| [async](#async) | `@litert/utils-async` | 15 |
| [concurrent](#concurrent) | `@litert/concurrent` | 16 |
| [flow-control](#flow-control) | `@litert/utils-flow-control` | 2 |
| [network](#network) | `@litert/utils-network` | 6 |
| [number](#number) | `@litert/utils-number` | 2 |
| [object](#object) | `@litert/utils-object` | 11 |
| [string](#string) | `@litert/utils-string` | 25 |
| [test](#test) | `@litert/utils-test` | 5 |
| [ts-types](#ts-types) | `@litert/utils-ts-types` | 19 |

### array

Deduplicate imported contacts, find shared, merged and remaining contact lists,
compare ordered invoice lines, split delivery batches, and build lookup dictionaries.

| API | ESM source | Supporting exports |
| --- | --- | --- |
| `deduplicate` | [.ts](src/array/Function.Deduplicate.ts) | — |
| `diff` | [.ts](src/array/Function.Diff.ts) | — |
| `equals` | [.ts](src/array/Function.Equals.ts) | — |
| `intersection` | [.ts](src/array/Function.Intersection.ts) | — |
| `toChunks` | [.ts](src/array/Function.ToChunks.ts) | — |
| `toDict` | [.ts](src/array/Function.ToDict.ts) | — |
| `union` | [.ts](src/array/Function.Union.ts) | — |

### async

Run background notifications, retry operations, and handle timeouts and cancellation.

| API | ESM source | Supporting exports |
| --- | --- | --- |
| `AbortTimeoutController` | [.ts](src/async/Class.AbortTimeoutController.ts) | `E_ABORTED` |
| `BackgroundRunner` | [.ts](src/async/Class.BackgroundRunner.ts) | `IBackgroundRunnerEvents`, `IBackgroundRunnerOptions`, `DEFAULT_BG_RUNNER_WAIT_FN` |
| `EventEmitter` | [.ts](src/async/Class.EventEmitter.ts) | — |
| `FiberController` | [.ts](src/async/Class.FiberController.ts) | `IFiberContext`, `IFiberExecution`, `IFiberOptions`, `E_FIBER_EXITED` |
| `PromiseController` | [.ts](src/async/Class.PromiseController.ts) | `E_TIMEOUT`, `IPromiseResolver`, `IPromiseRejecter` |
| `autoRetry` | [.ts](src/async/Function.AutoRetry.ts) | `DEFAULT_BEFORE_RETRY`, `IBeforeRetryCallback`, `IRetryOptions`, `IRetryContext`, `E_ABORTED` |
| `compositeRetryDelayGenerator` | [.ts](src/async/Function.CompositeRetryDelayGenerator.ts) | `IRetryDelayOptions` |
| `createExponentialBackoffDelayGenerator` | [.ts](src/async/Function.CreateExponentialBackoffDelayGenerator.ts) | — |
| `equalJitter` | [.ts](src/async/Function.EqualJitter.ts) | — |
| `fullJitter` | [.ts](src/async/Function.FullJitter.ts) | — |
| `once` | [.ts](src/async/Function.Once.ts) | `EventEmitter`, `E_ABORTED` |
| `sleep` | [.ts](src/async/Function.Sleep.ts) | — |
| `sleepUntil` | [.ts](src/async/Function.SleepUntil.ts) | `E_ABORTED` |
| `withAbortSignal` | [.ts](src/async/Function.WithAbortSignal.ts) | `IWithAbortSignalOptions`, `E_ABORTED` |
| `withTimeout` | [.ts](src/async/Function.WithTimeout.ts) | `IWithTimeoutOptions`, `IAsyncErrorContext`, `E_TIMEOUT` |

### concurrent

Coordinate job batches, rate limits, circuit breakers, and shared resources.

| API | ESM source | Supporting exports |
| --- | --- | --- |
| `BatchBuffer` | [.ts](src/concurrent/Class.BatchBuffer.ts) | `IBatchBufferOptions` |
| `CircuitBreaker` | [.ts](src/concurrent/Class.CircuitBreaker.ts) | `ICircuitBreakerEvents`, `ICircuitBreakerOptionsLegacy`, `ICircuitBreakerOptions` |
| `ConcurrentRunner` | [.ts](src/concurrent/Class.ConcurrentRunner.ts) | `IConcurrentRunnerOptions`, `IConcurrentRunOptions`, `IConcurrentRunnerTaskContext`, `IConcurrentTask`, `ConcurrentRunner.REJECT_ON_FULL`, `ConcurrentRunner.NO_WAIT_TIMEOUT`, `ConcurrentRunner.UNLIMITED_QUEUE_DEPTH`, `E_CONCURRENCY_LIMITED`, `E_INVALID_CONCURRENT_RUNNER_OPTIONS` |
| `CountingRateLimiter` | [.ts](src/concurrent/Class.CountingRateLimiter.ts) | `ICountingRateLimiterOptions`, `ISyncRateLimiter`, `E_RATE_LIMITED` |
| `DebounceController` | [.ts](src/concurrent/Class.DebounceController.ts) | `IDebouncingFunction`, `IDebounceOptions`, `IDebounceControllerEvents` |
| `ErrorRateCircuitBreakerCounter` | [.ts](src/concurrent/Class.ErrorRateCircuitBreakerCounter.ts) | `IErrorRateCircuitBreakerCounterOptions`, `ICounter` |
| `FiberPool` | [.ts](src/concurrent/Class.FiberPool.ts) | `IFiberPoolOptions`, `IFiberPoolEvents`, `DEFAULT_MIN_IDLE_FIBERS`, `DEFAULT_MAX_IDLE_FIBERS`, `DEFAULT_IDLE_TIMEOUT`, `DEFAULT_WAIT_TIMEOUT`, `DEFAULT_MAX_WAITS`, `IFiberFunction`, `IRunOptions` |
| `LeakyBucketRateLimiter` | [.ts](src/concurrent/Class.LeakyBucketRateLimiter.ts) | `ILeakyBucketRateLimiterOptions`, `IAsyncRateLimiter` |
| `LeakyBucketRateLimiterManager` | [.ts](src/concurrent/Class.LeakyBucketRateLimiterManager.ts) | `ILeakyBucketRateLimiterManagerOptions`, `IAsyncRateLimiterManager` |
| `LegacyCircuitBreakerCounter` | [.ts](src/concurrent/Class.LegacyCircuitBreakerCounter.ts) | — |
| `ManualBreaker` | [.ts](src/concurrent/Class.ManualBreaker.ts) | `IManualBreakerEvents`, `ISimpleFn`, `IBreaker`, `E_BREAKER_OPENED` |
| `MemoryMutex` | [.ts](src/concurrent/Class.MemoryMutex.ts) | `E_LOCK_FAILED`, `IMemoryMutexOptions` |
| `SlideWindowCounter` | [.ts](src/concurrent/Class.SlideWindowCounter.ts) | `ISlideWindowCounterOptions` |
| `ThrottleController` | [.ts](src/concurrent/Class.ThrottleController.ts) | — |
| `TokenBucketRateLimiter` | [.ts](src/concurrent/Class.TokenBucketRateLimiter.ts) | `ITokenBucketRateLimiterOptions`, `ISyncRateLimiter` |
| `TokenBucketRateLimiterManager` | [.ts](src/concurrent/Class.TokenBucketRateLimiterManager.ts) | `ITokenBucketRateLimiterManagerOptions`, `ISyncRateLimiterManager` |

### flow-control

Choose validated defaults and handle synchronous or asynchronous failures.

| API | ESM source | Supporting exports |
| --- | --- | --- |
| `tryCatch` | [.ts](src/flow-control/Function.TryCatch.ts) | `ITryCatchOptions`, `ITryCatchResult` |
| `useValueOr` | [.ts](src/flow-control/Function.UseValueOr.ts) | — |

### network

Validate configured addresses and convert IPv6 addresses for protocol processing.

| API | ESM source | Supporting exports |
| --- | --- | --- |
| `isValidIPv4Address` | [.ts](src/network/Function.IsValidIPv4Address.ts) | — |
| `isValidIPv6Address` | [.ts](src/network/Function.IsValidIPv6Address.ts) | — |
| `isValidMacAddress` | [.ts](src/network/Function.IsValidMacAddress.ts) | — |
| `normalizeIPv6Address` | [.ts](src/network/Function.NormalizeIPv6Address.ts) | — |
| `parseIPv6Address` | [.ts](src/network/Function.ParseIPv6Address.ts) | — |
| `parseIPv6AddressToUInt16Array` | [.ts](src/network/Function.ParseIPv6AddressToUInt16Array.ts) | — |

### number

Generate bounded retry delays and convert storage sizes and durations.

| API | ESM source | Supporting exports |
| --- | --- | --- |
| `Units.UnitConverter` | [.ts](src/number/Class.UnitConverter.ts) | `Units.IUnit`, `Units.IUnitConverterOptions` |
| `randomBetween` | [.ts](src/number/Function.RandomBetween.ts) | — |

### object

Select, merge, freeze, and inspect application objects and nested configuration.

| API | ESM source | Supporting exports |
| --- | --- | --- |
| `PropertyPathParser` | [.ts](src/object/Class.PropertyPathParser.ts) | — |
| `copyProperties` | [.ts](src/object/Function.CopyProperties.ts) | — |
| `deepFreeze` | [.ts](src/object/Function.DeepFreeze.ts) | — |
| `deepMerge` | [.ts](src/object/Function.DeepMerge.ts) | `IDeepMergeOptions` |
| `getConstructor` | [.ts](src/object/Function.GetConstructor.ts) | — |
| `getPropertyByPath` | [.ts](src/object/Function.GetPropertyByPath.ts) | `IGetPropertyByPathOptions` |
| `getPropertyNames` | [.ts](src/object/Function.GetPropertyNames.ts) | — |
| `hasProperties` | [.ts](src/object/Function.HasProperties.ts) | — |
| `isClassConstructor` | [.ts](src/object/Function.IsClassConstructor.ts) | — |
| `isSubclassOf` | [.ts](src/object/Function.IsSubclassOf.ts) | — |
| `pickProperties` | [.ts](src/object/Function.PickProperties.ts) | — |

### string

Parse configuration and units, normalize text, validate names, and escape output.

| API | ESM source | Supporting exports |
| --- | --- | --- |
| `UnitParser` | [.ts](src/string/Class.UnitParser.ts) | `IUnitInfo`, `IUnitParserOptions`, `IUnitParserResult` |
| `WildcardCompiler` | [.ts](src/string/Class.WildcardCompiler.ts) | `IWildcardCompilerOptions` |
| `htmlEscape` | [.ts](src/string/Function.HtmlEscape.ts) | — |
| `includeEvilSpaceChars` | [.ts](src/string/Function.IncludeEvilSpaceChars.ts) | — |
| `includeEvilWhitespaceChars` | [.ts](src/string/Function.IncludeEvilWhitespaceChars.ts) | — |
| `isEmailAddress` | [.ts](src/string/Function.IsEmailAddress.ts) | `IEmailValidationOptions` |
| `isLowerCamelCase` | [.ts](src/string/Function.IsLowerCamelCase.ts) | — |
| `isLowerKebabCase` | [.ts](src/string/Function.IsLowerKebabCase.ts) | — |
| `isLowerSnakeCase` | [.ts](src/string/Function.IsLowerSnakeCase.ts) | — |
| `isPascalCase` | [.ts](src/string/Function.IsPascalCase.ts) | — |
| `isUpperCamelCase` | [.ts](src/string/Function.IsUpperCamelCase.ts) | — |
| `isUpperKebabCase` | [.ts](src/string/Function.IsUpperKebabCase.ts) | — |
| `isUpperSnakeCase` | [.ts](src/string/Function.IsUpperSnakeCase.ts) | — |
| `parseBooleanValue` | [.ts](src/string/Function.ParseBooleanValue.ts) | `IParseBooleanValueOptions`, `DEFAULT_BOOLEAN_VALUE_MAPPINGS` |
| `parseKeyValue` | [.ts](src/string/Function.ParseKeyValue.ts) | `IParseKeyValueOptions` |
| `random` | [.ts](src/string/Function.Random.ts) | `ERandomStringCharset`, `DEFAULT_RANDOM_CHARSET` |
| `regexpEscape` | [.ts](src/string/Function.RegexpEscape.ts) | — |
| `replaceEvilSpaceChars` | [.ts](src/string/Function.ReplaceEvilSpaceChars.ts) | — |
| `replaceEvilWhitespaceChars` | [.ts](src/string/Function.ReplaceEvilWhitespaceChars.ts) | — |
| `splitIntoLines` | [.ts](src/string/Function.SplitIntoLines.ts) | — |
| `toChunks` | [.ts](src/string/Function.ToChunks.ts) | — |
| `toChunksBackward` | [.ts](src/string/Function.ToChunksBackward.ts) | — |
| `toMacString` | [.ts](src/string/Function.ToMacString.ts) | — |
| `toUnixString` | [.ts](src/string/Function.ToUnixString.ts) | — |
| `toWindowsString` | [.ts](src/string/Function.ToWindowsString.ts) | — |

### test

Use Node test contexts to drive mocked timers and temporarily configure environment variables.

| API | ESM source | Supporting exports |
| --- | --- | --- |
| `autoTick` | [.ts](src/test/Function.AutoTick.ts) | — |
| `autoTickMs` | [.ts](src/test/Function.AutoTickMs.ts) | `IAutoTickMsOptions` |
| `withEnv` | [.ts](src/test/Function.WithEnv.ts) | — |
| `expectType` | [.ts](src/test/Function.ExpectType.ts) | — |
| `expectExactType` | [.ts](src/test/Function.ExpectExactType.ts) | — |

### ts-types

Apply each public type utility to application values, callbacks, configuration, or registries.

| API | ESM source | Supporting exports |
| --- | --- | --- |
| `UtilityError` | [.ts](src/ts-types/Class.UtilityError.ts) | — |
| `IAdvancedType` | [.ts](src/ts-types/Type.IAdvancedType.ts) | — |
| `IAsyncFunction` | [.ts](src/ts-types/Type.IAsyncFunction.ts) | — |
| `IBasicType` | [.ts](src/ts-types/Type.IBasicType.ts) | — |
| `IConstructor` | [.ts](src/ts-types/Type.IConstructor.ts) | — |
| `IDeepPartial` | [.ts](src/ts-types/Type.IDeepPartial.ts) | — |
| `IDeepReadonly` | [.ts](src/ts-types/Type.IDeepReadonly.ts) | — |
| `IDict` | [.ts](src/ts-types/Type.IDict.ts) | — |
| `IElementOfArray` | [.ts](src/ts-types/Type.IElementOfArray.ts) | — |
| `IFunction` | [.ts](src/ts-types/Type.IFunction.ts) | — |
| `IInstanceOf` | [.ts](src/ts-types/Type.IInstanceOf.ts) | — |
| `IMaybeArray` | [.ts](src/ts-types/Type.IMaybeArray.ts) | — |
| `IMaybeAsync` | [.ts](src/ts-types/Type.IMaybeAsync.ts) | — |
| `IMaybeVoid` | [.ts](src/ts-types/Type.IMaybeVoid.ts) | — |
| `INullable` | [.ts](src/ts-types/Type.INullable.ts) | — |
| `IObject` | [.ts](src/ts-types/Type.IObject.ts) | — |
| `IToPromise` | [.ts](src/ts-types/Type.IToPromise.ts) | — |
| `IfIsAny` | [.ts](src/ts-types/Type.IfIsAny.ts) | — |
| `IfIsNever` | [.ts](src/ts-types/Type.IfIsNever.ts) | — |
