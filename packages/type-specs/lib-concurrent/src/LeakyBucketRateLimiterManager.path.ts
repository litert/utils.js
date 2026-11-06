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

import * as Lib from '@litert/concurrent/class/LeakyBucketRateLimiterManager';
import { expectExactType } from '@litert/utils-test/functions/ExpectExactType';

type IErrorConstructor = new (...args: any[]) => Error;

interface IExpectedOptions {
    capacity: number;
    leakIntervalMs: number;
    cleanDelayMs?: number;
    errorCtorOnLimited?: IErrorConstructor;
}

/**
 * Keyed limiters preserve numeric options, string keys, cleanup/status operations and awaited generic call results.
 * Missing configuration, numeric keys and invalid callbacks must be rejected.
 * @covers @litert/concurrent/class/LeakyBucketRateLimiterManager#LeakyBucketRateLimiterManager
 * @covers @litert/concurrent/class/LeakyBucketRateLimiterManager#ILeakyBucketRateLimiterManagerOptions
 */
export function caseLeakyBucketRateLimiterManager(): void {

    expectExactType<IExpectedOptions, Lib.ILeakyBucketRateLimiterManagerOptions>();
    const options: Lib.ILeakyBucketRateLimiterManagerOptions = { 'capacity': 2, 'leakIntervalMs': 100, 'cleanDelayMs': 500, 'errorCtorOnLimited': Error };
    const manager = new Lib.LeakyBucketRateLimiterManager(options);
    const blocked = manager.isBlocking('client');
    const challenge = manager.challenge('client');
    const reset = manager.reset('client');
    const clean = manager.clean();
    const value = manager.call('client', (): number => 1);
    const promised = manager.call('client', async (): Promise<string> => 'ok');
    expectExactType<boolean, typeof blocked>();
    expectExactType<Promise<void>, typeof challenge>();
    expectExactType<void, typeof reset>();
    expectExactType<void, typeof clean>();
    expectExactType<Promise<number>, typeof value>();
    expectExactType<Promise<string>, typeof promised>();
    const size = manager.size();
    expectExactType<number, typeof size>();
    // @ts-expect-error Required timing options cannot be omitted.
    new Lib.LeakyBucketRateLimiterManager({ 'capacity': 2 });
    // @ts-expect-error Limiter keys must be strings.
    manager.challenge(1);
    // @ts-expect-error Status operations also require string keys.
    manager.isBlocking(1);
    // @ts-expect-error Reset requires the same string key.
    manager.reset(1);
    // @ts-expect-error Managed calls execute functions only.
    manager.call('client', 1);
}
