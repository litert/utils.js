/**
 * Copyright 2026 Angus.Fenying <fenying@litert.org>
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   https://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

import * as Lib from '@litert/concurrent';
import { expectExactType } from '@litert/utils-test/functions/ExpectExactType';

type IExpectedSimpleFunction = () => unknown;
type IExpectedCallback = (id: number, label?: string) => string;
type IExpectedAsyncCallback = (id: number, label?: string) => Promise<string>;

interface IExpectedCounter {
    getTotal(): number;
    increase(): number;
    reset(): void;
}

/**
 * Shared counter and zero-argument callback types retain exact public shapes; breakers preserve callback types and return values.
 * Nonfunctions and callback argument mismatches must be rejected.
 * @covers @litert/concurrent#ICounter
 * @covers @litert/concurrent#ISimpleFn
 * @covers @litert/concurrent#IBreaker
 */
export function caseSharedCounterAndBreaker(breaker: Lib.IBreaker): void {

    expectExactType<IExpectedCounter, Lib.ICounter>();
    expectExactType<IExpectedSimpleFunction, Lib.ISimpleFn>();
    const result = breaker.call((): number => 1);
    const promised = breaker.call(async (): Promise<string> => 'ok');
    const callback: IExpectedCallback = (id, label) => `${id}:${label ?? ''}`;
    const wrapped = breaker.wrap(callback);
    expectExactType<number, typeof result>();
    expectExactType<Promise<string>, typeof promised>();
    expectExactType<IExpectedCallback, typeof wrapped>();
    // @ts-expect-error Breaker calls require a function.
    breaker.call(1);
    // @ts-expect-error Wrapping preserves numeric callback parameters.
    wrapped('order');
}

/**
 * Synchronous limiter contracts keep boolean status, void controls and callback-preserving call/wrap behavior.
 * @covers @litert/concurrent#ISyncRateLimiter
 */
export function caseSyncLimiter(limiter: Lib.ISyncRateLimiter): void {

    const blocked = limiter.isBlocking();
    const idle = limiter.isIdle();
    const challenge = limiter.challenge();
    const reset = limiter.reset();
    const value = limiter.call((): number => 1);
    const callback: IExpectedCallback = (id, label) => `${id}:${label ?? ''}`;
    const wrapped = limiter.wrap(callback);
    expectExactType<boolean, typeof blocked>();
    expectExactType<boolean, typeof idle>();
    expectExactType<void, typeof challenge>();
    expectExactType<void, typeof reset>();
    expectExactType<number, typeof value>();
    expectExactType<IExpectedCallback, typeof wrapped>();
    // @ts-expect-error Synchronous limiters execute functions only.
    limiter.call(1);
}

/**
 * Synchronous limiter managers require string keys for status, challenge, reset and generic calls, with void cleanup.
 * @covers @litert/concurrent#ISyncRateLimiterManager
 */
export function caseSyncManager(manager: Lib.ISyncRateLimiterManager): void {

    const blocked = manager.isBlocking('client');
    const challenge = manager.challenge('client');
    const reset = manager.reset('client');
    const clean = manager.clean();
    const value = manager.call('client', (): number => 1);
    expectExactType<boolean, typeof blocked>();
    expectExactType<void, typeof challenge>();
    expectExactType<void, typeof reset>();
    expectExactType<void, typeof clean>();
    expectExactType<number, typeof value>();
    // @ts-expect-error Manager keys are strings.
    manager.challenge(1);
}

/**
 * Asynchronous limiter interfaces allow immediate or promised status/reset, require promised challenges and await callback results.
 * Wrapping preserves parameters and returns a single Promise layer for sync or async callbacks.
 * @covers @litert/concurrent#IAsyncRateLimiter
 */
export function caseAsyncLimiter(limiter: Lib.IAsyncRateLimiter): void {

    const blocked = limiter.isBlocking();
    const idle = limiter.isIdle();
    const challenge = limiter.challenge();
    const reset = limiter.reset();
    const value = limiter.call((): number => 1);
    const promised = limiter.call(async (): Promise<string> => 'ok');
    const callback: IExpectedCallback = (id, label) => `${id}:${label ?? ''}`;
    const wrapped = limiter.wrap(callback);
    const asyncCallback: IExpectedAsyncCallback = async (id, label) => `${id}:${label ?? ''}`;
    const asyncWrapped = limiter.wrap(asyncCallback);
    expectExactType<boolean | Promise<boolean>, typeof blocked>();
    expectExactType<boolean | Promise<boolean>, typeof idle>();
    expectExactType<Promise<void>, typeof challenge>();
    expectExactType<void | Promise<void>, typeof reset>();
    expectExactType<Promise<number>, typeof value>();
    expectExactType<Promise<string>, typeof promised>();
    expectExactType<IExpectedAsyncCallback, typeof wrapped>();
    expectExactType<IExpectedAsyncCallback, typeof asyncWrapped>();
    // @ts-expect-error Asynchronous limiter callbacks must be callable.
    limiter.call(1);
    // @ts-expect-error Wrapped callbacks retain their original arguments.
    wrapped('order');
}

/**
 * Asynchronous managers combine string keys with maybe-async status/reset/cleanup and promised callback results.
 * @covers @litert/concurrent#IAsyncRateLimiterManager
 */
export function caseAsyncManager(manager: Lib.IAsyncRateLimiterManager): void {

    const blocked = manager.isBlocking('client');
    const challenge = manager.challenge('client');
    const reset = manager.reset('client');
    const clean = manager.clean();
    const value = manager.call('client', (): number => 1);
    const promised = manager.call('client', async (): Promise<string> => 'ok');
    expectExactType<boolean | Promise<boolean>, typeof blocked>();
    expectExactType<Promise<void>, typeof challenge>();
    expectExactType<void | Promise<void>, typeof reset>();
    expectExactType<void | Promise<void>, typeof clean>();
    expectExactType<Promise<number>, typeof value>();
    expectExactType<Promise<string>, typeof promised>();
    // @ts-expect-error Asynchronous manager keys are strings.
    manager.call(1, (): number => 1);
    // @ts-expect-error Managed operations require functions.
    manager.call('client', 1);
}
