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

import * as Lib from '@litert/concurrent/class/CircuitBreaker';
import { expectExactType } from '@litert/utils-test/functions/ExpectExactType';
import { expectType } from '@litert/utils-test/functions/ExpectType';

interface IExpectedWindowCounter {
    getTotal(): number;
    increase(): number;
    reset(): void;
}

type IErrorConstructor = new (...args: any[]) => Error;
type IExpectedCallback = () => string;

interface IExpectedCounter {
    record(success: boolean): void;
    reset(): void;
    isBlocked(): boolean;
}

interface IExpectedEventMap {
    'error': [error: unknown];
    'opened': [];
    ['half_opened']: [];
    'closed': [];
}

interface IExpectedOptions {
    requestCounter: IExpectedCounter;
    cooldownTimeMs?: number;
    warmupThreshold?: number;
    isFailure?: (error: unknown) => boolean;
    errorCtorOnOpen?: IErrorConstructor;
}

interface IExpectedLegacyOptions {
    breakThreshold?: number;
    counter?: IExpectedWindowCounter;
    cooldownTimeMs?: number;
    warmupThreshold?: number;
    isFailure?: (error: unknown) => boolean;
    errorCtorOnOpen?: IErrorConstructor;
}

interface IExpectedRateOptions {
    errorRateThreshold: number;
    minRequest: number;
    createCounter?: () => IExpectedWindowCounter;
}

/**
 * Breaker options retain modern and legacy shapes, boolean failure classifiers, exact event tuples and counter interfaces.
 * @covers @litert/concurrent/class/CircuitBreaker#ICircuitBreakerOptions
 * @covers @litert/concurrent/class/CircuitBreaker#ICircuitBreakerOptionsLegacy
 * @covers @litert/concurrent/class/CircuitBreaker#ICircuitBreakerEvents
 * @covers @litert/concurrent/class/CircuitBreaker#ICircuitBreakerCounter
 * @covers @litert/concurrent/class/CircuitBreaker#IErrorRateCircuitBreakerCounterOptions
 */
export function caseCircuitBreakerTypes(): void {

    expectExactType<IExpectedCounter, Lib.ICircuitBreakerCounter>();
    expectExactType<IExpectedEventMap, Lib.ICircuitBreakerEvents>();
    expectExactType<IExpectedOptions, Lib.ICircuitBreakerOptions>();
    expectExactType<IExpectedLegacyOptions, Lib.ICircuitBreakerOptionsLegacy>();
    expectExactType<IExpectedRateOptions, Lib.IErrorRateCircuitBreakerCounterOptions>();
}

/**
 * Breakers accept optional or modern configuration, preserve synchronous and asynchronous callback results and expose boolean states.
 * Wrong option fields, callbacks requiring arguments and invalid event payloads must be rejected.
 * @covers @litert/concurrent/class/CircuitBreaker#CircuitBreaker
 */
export function caseCircuitBreaker(): void {

    const counter = new Lib.ErrorRateCircuitBreakerCounter({ 'errorRateThreshold': 0.5, 'minRequest': 10 });
    const options: Lib.ICircuitBreakerOptions = {
        'requestCounter': counter,
        'cooldownTimeMs': 100,
        'warmupThreshold': 2,
        'isFailure': error => {

            expectExactType<unknown, typeof error>();
            return error instanceof Error;
        },
        'errorCtorOnOpen': Error,
    };
    const breaker = new Lib.CircuitBreaker(options);
    const defaultBreaker = new Lib.CircuitBreaker();
    const legacy = new Lib.CircuitBreaker({ 'breakThreshold': 3, 'counter': { 'getTotal': (): number => 0, 'increase': (): number => 1, 'reset': (): void => {} } });
    const callback: IExpectedCallback = (): string => 'ok';
    const value = breaker.call(callback);
    const promised = breaker.call(async (): Promise<number> => 1);
    const wrapped = breaker.wrap(callback);
    const open = breaker.open();
    const until = breaker.open(Date.now() + 100);
    const close = breaker.close();
    const opened = breaker.isOpened();
    const closed = breaker.isClosed();
    const halfOpened = breaker.isHalfOpened();
    expectExactType<string, typeof value>();
    expectExactType<Promise<number>, typeof promised>();
    expectExactType<IExpectedCallback, typeof wrapped>();
    expectExactType<void, typeof open>();
    expectExactType<void, typeof until>();
    expectExactType<void, typeof close>();
    expectExactType<boolean, typeof opened>();
    expectExactType<boolean, typeof closed>();
    expectExactType<boolean, typeof halfOpened>();
    expectType<Lib.CircuitBreaker>(defaultBreaker);
    expectType<Lib.CircuitBreaker>(legacy);
    breaker.on('error', error => {

        expectExactType<unknown, typeof error>();
    });
    breaker.emit('opened');
    breaker.emit('half_opened');
    breaker.emit('closed');
    // @ts-expect-error Callbacks must be callable without arguments.
    breaker.call((id: number): number => id);
    // @ts-expect-error Wrapped callbacks obey the same zero-argument constraint.
    breaker.wrap((id: number): number => id);
    // @ts-expect-error Open deadlines are numeric timestamps.
    breaker.open('tomorrow');
    // @ts-expect-error State events carry no payload.
    breaker.emit('opened', true);
    // @ts-expect-error Failure classifiers must return booleans.
    new Lib.CircuitBreaker({ 'requestCounter': counter, 'isFailure': (): string => 'yes' });
}

/**
 * Both counter strategies expose boolean recording, void reset and boolean blocked state; rate options require thresholds.
 * Numeric recording and incorrect threshold configuration must fail compilation.
 * @covers @litert/concurrent/class/CircuitBreaker#ErrorRateCircuitBreakerCounter
 * @covers @litert/concurrent/class/CircuitBreaker#LegacyCircuitBreakerCounter
 */
export function caseCircuitBreakerCounters(): void {

    const rate = new Lib.ErrorRateCircuitBreakerCounter({
        'errorRateThreshold': 0.5,
        'minRequest': 5,
        'createCounter': (): IExpectedWindowCounter => ({ 'getTotal': (): number => 0, 'increase': (): number => 1, 'reset': (): void => {} }),
    });
    const legacy = new Lib.LegacyCircuitBreakerCounter(3, { 'getTotal': (): number => 0, 'increase': (): number => 1, 'reset': (): void => {} });
    const defaultLegacy = new Lib.LegacyCircuitBreakerCounter();
    const rateRecord = rate.record(false);
    const rateReset = rate.reset();
    const rateBlocked = rate.isBlocked();
    const legacyRecord = legacy.record(true);
    const legacyReset = legacy.reset();
    const legacyBlocked = legacy.isBlocked();
    expectExactType<void, typeof rateRecord>();
    expectExactType<void, typeof rateReset>();
    expectExactType<boolean, typeof rateBlocked>();
    expectExactType<void, typeof legacyRecord>();
    expectExactType<void, typeof legacyReset>();
    expectExactType<boolean, typeof legacyBlocked>();
    expectType<Lib.LegacyCircuitBreakerCounter>(defaultLegacy);
    // @ts-expect-error Recording requires a success boolean.
    rate.record(1);
    // @ts-expect-error Legacy recording has the same boolean contract.
    legacy.record('success');
    // @ts-expect-error Rate options require both threshold and minimum request count.
    new Lib.ErrorRateCircuitBreakerCounter({ 'errorRateThreshold': 0.5 });
    // @ts-expect-error Legacy thresholds must be numeric.
    new Lib.LegacyCircuitBreakerCounter('3');
}
