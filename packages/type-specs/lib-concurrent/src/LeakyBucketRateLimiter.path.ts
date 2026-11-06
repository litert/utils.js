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

import * as Lib from '@litert/concurrent/class/LeakyBucketRateLimiter';
import { expectExactType } from '@litert/utils-test/functions/ExpectExactType';

type IErrorConstructor = new (...args: any[]) => Error;
type IExpectedCallback = (id: number, label?: string) => string;
type IExpectedAsyncCallback = (id: number, label?: string) => Promise<string>;

interface IExpectedOptions {
    capacity: number;
    leakIntervalMs: number;
    errorCtorOnLimited?: IErrorConstructor;
}

/**
 * Leaky buckets accept exact numeric options and convert synchronous callbacks to promised results while preserving parameters.
 * Asynchronous callbacks retain a single Promise layer; missing options and wrong wrapped arguments are rejected.
 * @covers @litert/concurrent/class/LeakyBucketRateLimiter#LeakyBucketRateLimiter
 * @covers @litert/concurrent/class/LeakyBucketRateLimiter#ILeakyBucketRateLimiterOptions
 */
export function caseLeakyBucketRateLimiter(): void {

    expectExactType<IExpectedOptions, Lib.ILeakyBucketRateLimiterOptions>();
    const limiter = new Lib.LeakyBucketRateLimiter({ 'capacity': 2, 'leakIntervalMs': 100 });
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
    expectExactType<boolean, typeof blocked>();
    expectExactType<boolean, typeof idle>();
    expectExactType<Promise<void>, typeof challenge>();
    expectExactType<void, typeof reset>();
    expectExactType<Promise<number>, typeof value>();
    expectExactType<Promise<string>, typeof promised>();
    expectExactType<IExpectedAsyncCallback, typeof wrapped>();
    expectExactType<IExpectedAsyncCallback, typeof asyncWrapped>();
    // @ts-expect-error Leak timing is a required option.
    new Lib.LeakyBucketRateLimiter({ 'capacity': 2 });
    // @ts-expect-error The callback must be callable.
    limiter.call('work');
    // @ts-expect-error Wrapped arguments retain their original numeric type.
    wrapped('order');
}
