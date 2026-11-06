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

import * as Lib from '@litert/concurrent/class/FiberPool';
import { expectExactType } from '@litert/utils-test/functions/ExpectExactType';

interface IExpectedOptions {
    maxFibers: number;
    maxIdleFibers?: number;
    minIdleFibers?: number;
    idleTimeout?: number;
    defaultWaitTimeout?: number;
    maxWaits?: number;
}

interface IExpectedEvents {
    'error': [error: unknown];
}

type IExpectedFunction = (data: number) => Promise<string>;

interface IExpectedRunOptions {
    waitTimeout?: number;
    data: number;
    function: IExpectedFunction;
}

/**
 * Fiber options, event payloads and run options keep their exact shapes; defaults remain literal constants.
 * @covers @litert/concurrent/class/FiberPool#IFiberPoolOptions
 * @covers @litert/concurrent/class/FiberPool#IFiberPoolEvents
 * @covers @litert/concurrent/class/FiberPool#IFiberFunction
 * @covers @litert/concurrent/class/FiberPool#IRunOptions
 * @covers @litert/concurrent/class/FiberPool#DEFAULT_MIN_IDLE_FIBERS
 * @covers @litert/concurrent/class/FiberPool#DEFAULT_MAX_IDLE_FIBERS
 * @covers @litert/concurrent/class/FiberPool#DEFAULT_IDLE_TIMEOUT
 * @covers @litert/concurrent/class/FiberPool#DEFAULT_WAIT_TIMEOUT
 * @covers @litert/concurrent/class/FiberPool#DEFAULT_MAX_WAITS
 */
export function caseFiberPoolTypes(): void {

    expectExactType<IExpectedOptions, Lib.IFiberPoolOptions>();
    expectExactType<IExpectedEvents, Lib.IFiberPoolEvents>();
    expectExactType<IExpectedFunction, Lib.IFiberFunction<number, string>>();
    expectExactType<IExpectedRunOptions, Lib.IRunOptions<number, string>>();
    expectExactType<1, typeof Lib.DEFAULT_MIN_IDLE_FIBERS>();
    expectExactType<1, typeof Lib.DEFAULT_MAX_IDLE_FIBERS>();
    expectExactType<10000, typeof Lib.DEFAULT_IDLE_TIMEOUT>();
    expectExactType<10000, typeof Lib.DEFAULT_WAIT_TIMEOUT>();
    expectExactType<10, typeof Lib.DEFAULT_MAX_WAITS>();
}

/**
 * Fiber pools infer data and result types, return promised results and expose readonly numeric activity counters.
 * Wrong data, synchronous functions and writes to counters must fail compilation.
 * @covers @litert/concurrent/class/FiberPool#FiberPool
 */
export function caseFiberPool(): void {

    const pool = new Lib.FiberPool({ 'maxFibers': 2 });
    const options: Lib.IRunOptions<number, string> = {
        'data': 1,
        'waitTimeout': 100,
        'function': async data => {

            expectExactType<number, typeof data>();
            return String(data);
        },
    };
    const result = pool.run(options);
    const explicit = pool.run<number, string>(options);
    const closed = pool.isClosed();
    const close = pool.close();
    expectExactType<Promise<string>, typeof result>();
    expectExactType<Promise<string>, typeof explicit>();
    expectExactType<number, typeof pool.idleFibers>();
    expectExactType<number, typeof pool.busyFibers>();
    expectExactType<boolean, typeof closed>();
    expectExactType<void, typeof close>();
    pool.on('error', error => {

        expectExactType<unknown, typeof error>();
    });
    // @ts-expect-error The maximum fiber count is required.
    new Lib.FiberPool({});
    // @ts-expect-error Explicit data type parameters reject incompatible inputs.
    pool.run<number, string>({ 'data': 'order', 'function': async (): Promise<string> => 'ok' });
    // @ts-expect-error Fiber functions must return Promises.
    pool.run({ 'data': 1, 'function': (data: number): string => String(data) });
    // @ts-expect-error Idle counters are readonly.
    pool.idleFibers = 2;
    // @ts-expect-error Busy counters are readonly.
    pool.busyFibers = 2;
}
