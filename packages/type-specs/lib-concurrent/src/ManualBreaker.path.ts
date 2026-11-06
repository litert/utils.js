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

import * as Lib from '@litert/concurrent/class/ManualBreaker';
import { expectExactType } from '@litert/utils-test/functions/ExpectExactType';
import { expectType } from '@litert/utils-test/functions/ExpectType';

type IExpectedCallback = () => string;

interface IExpectedEvents {
    'error': [error: unknown];
}

/**
 * Manual breakers accept optional default state and error constructors, expose void toggles and boolean state, and preserve callbacks.
 * Invalid states, non-Error constructors and callbacks requiring arguments must be rejected.
 * @covers @litert/concurrent/class/ManualBreaker#ManualBreaker
 * @covers @litert/concurrent/class/ManualBreaker#IManualBreakerEvents
 */
export function caseManualBreaker(): void {

    expectExactType<IExpectedEvents, Lib.IManualBreakerEvents>();
    const breaker = new Lib.ManualBreaker(false, Error);
    const defaultBreaker = new Lib.ManualBreaker();
    const open = breaker.open();
    const close = breaker.close();
    const opened = breaker.isOpened();
    const closed = breaker.isClosed();
    const callback: IExpectedCallback = (): string => 'ok';
    const value = breaker.call(callback);
    const promised = breaker.call(async (): Promise<number> => 1);
    const wrapped = breaker.wrap(callback);
    expectExactType<void, typeof open>();
    expectExactType<void, typeof close>();
    expectExactType<boolean, typeof opened>();
    expectExactType<boolean, typeof closed>();
    expectExactType<string, typeof value>();
    expectExactType<Promise<number>, typeof promised>();
    expectExactType<IExpectedCallback, typeof wrapped>();
    expectType<Lib.ManualBreaker>(defaultBreaker);
    breaker.on('error', error => {

        expectExactType<unknown, typeof error>();
    });
    // @ts-expect-error The default state must be boolean.
    new Lib.ManualBreaker('closed');
    // @ts-expect-error The error constructor must create Error instances.
    new Lib.ManualBreaker(true, Date);
    // @ts-expect-error Breakers execute callbacks without arguments.
    breaker.call((id: number): number => id);
    // @ts-expect-error Wrapping has the same zero-argument constraint.
    breaker.wrap((id: number): number => id);
}
