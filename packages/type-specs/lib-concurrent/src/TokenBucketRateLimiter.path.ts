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

import * as Lib from '@litert/concurrent/class/TokenBucketRateLimiter';
import { expectExactType } from '@litert/utils-test/functions/ExpectExactType';

type IErrorConstructor = new (...args: any[]) => Error;
type IExpectedCallback = (id: number, label?: string) => string;

interface IExpectedOptions {
    capacity: number;
    initialTokens?: number;
    refillIntervalMs: number;
    errorCtorOnLimited?: IErrorConstructor;
}

/**
 * The limiter retains exact option fields and synchronous status/control operations; call and wrap preserve generic results.
 * Missing required fields, nonfunctions and incompatible wrapped arguments must be rejected.
 * @covers @litert/concurrent/class/TokenBucketRateLimiter#TokenBucketRateLimiter
 * @covers @litert/concurrent/class/TokenBucketRateLimiter#ITokenBucketRateLimiterOptions
 */
export function caseTokenBucketRateLimiter(): void {

    expectExactType<IExpectedOptions, Lib.ITokenBucketRateLimiterOptions>();
    const options: Lib.ITokenBucketRateLimiterOptions = { 'capacity': 2, 'initialTokens': 1, 'refillIntervalMs': 100, 'errorCtorOnLimited': Error };
    const limiter = new Lib.TokenBucketRateLimiter(options);
    const blocked = limiter.isBlocking();
    const idle = limiter.isIdle();
    const challenge = limiter.challenge();
    const reset = limiter.reset();
    const value = limiter.call((): number => 1);
    const promised = limiter.call(async (): Promise<string> => 'ok');
    const callback: IExpectedCallback = (id, label) => `${id}:${label ?? ''}`;
    const wrapped = limiter.wrap(callback);
    expectExactType<boolean, typeof blocked>();
    expectExactType<boolean, typeof idle>();
    expectExactType<void, typeof challenge>();
    expectExactType<void, typeof reset>();
    expectExactType<number, typeof value>();
    expectExactType<Promise<string>, typeof promised>();
    expectExactType<IExpectedCallback, typeof wrapped>();
    // @ts-expect-error Required limiter options cannot be omitted.
    new Lib.TokenBucketRateLimiter({ 'capacity': 2 });
    // @ts-expect-error Limiter call accepts a function only.
    limiter.call('work');
    // @ts-expect-error Wrapped callbacks retain their input types.
    wrapped('order');
}
