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

import * as Lib from '@litert/utils-async/class/FiberController';
import { expectExactType } from '@litert/utils-test/functions/ExpectExactType';

/**
 * The fiber propagates data types into context and exposes typed lifecycle operations.
 *
 * @covers @litert/utils-async/class/FiberController#FiberController
 * @covers @litert/utils-async/class/FiberController#IFiberContext
 * @covers @litert/utils-async/class/FiberController#IFiberExecution
 * @covers @litert/utils-async/class/FiberController#IFiberOptions
 */
export function caseFiberController(): void {

    interface IData {
        count: number;
    }
    const main: Lib.IFiberExecution<IData> = async (ctx: Lib.IFiberContext<IData>) => {
        expectExactType<IData, typeof ctx.data>();
        expectExactType<AbortSignal, typeof ctx.signal>();
        const sleeping = ctx.sleep();
        expectExactType<Promise<void>, typeof sleeping>();
    };
    const opts: Lib.IFiberOptions<IData> = { data: { count: 1 }, main };
    const fiber = new Lib.FiberController(opts);
    const data = fiber.data;
    const sleeping = fiber.isSleeping();
    const running = fiber.isRunning();
    const exited = fiber.isExited();
    const resumed = fiber.resume();
    const aborted = fiber.abort();
    const exit = fiber.waitForExit();
    const sleep = fiber.waitForSleep();
    expectExactType<IData, typeof data>();
    expectExactType<boolean, typeof sleeping>();
    expectExactType<boolean, typeof running>();
    expectExactType<boolean, typeof exited>();
    expectExactType<boolean, typeof resumed>();
    expectExactType<void, typeof aborted>();
    expectExactType<Promise<void>, typeof exit>();
    expectExactType<Promise<void>, typeof sleep>();
    // @ts-expect-error Non-null fiber data is required.
    const missing: Lib.IFiberOptions<IData> = { main };
    void missing;
}

/* eslint-disable @typescript-eslint/no-explicit-any -- Verify the published dictionary default. */
type IFiberDefaultData = Record<string | number | symbol, any>;
interface IFiberDefaultContext {

    readonly data: IFiberDefaultData;
    readonly signal: AbortSignal;
    sleep(): Promise<void>;
}
type IFiberDefaultExecution = (context: IFiberDefaultContext) => Promise<void>;

/**
 * Use optional null data by default and preserve readonly context and explicit-data requirements.
 *
 * @covers @litert/utils-async/class/FiberController#FiberController
 * @covers @litert/utils-async/class/FiberController#IFiberContext
 * @covers @litert/utils-async/class/FiberController#IFiberExecution
 * @covers @litert/utils-async/class/FiberController#IFiberOptions
 */
export function caseFiberDefaultsAndModifiers(): void {

    const defaults = new Lib.FiberController({ 'main': async context => {

        expectExactType<null, typeof context.data>();
        // @ts-expect-error Context data cannot be replaced.
        context.data = null;
        // @ts-expect-error Context signals cannot be replaced.
        context.signal = new AbortController().signal;
    } });
    expectExactType<null, typeof defaults.data>();
    expectExactType<null, Lib.FiberController['data']>();
    expectExactType<IFiberDefaultData, Lib.IFiberContext['data']>();
    expectExactType<IFiberDefaultExecution, Lib.IFiberExecution>();
    const explicitNull: Lib.IFiberOptions<null> = { 'main': async () => {}, 'data': null };
    void explicitNull;
    // @ts-expect-error Fiber data cannot be replaced after construction.
    defaults.data = null;
    // @ts-expect-error Fiber main callbacks must return Promise<void>.
    new Lib.FiberController({ 'main': () => 1 });
    // @ts-expect-error Non-null data must match the explicitly selected type.
    new Lib.FiberController<number>({ 'data': 'wrong', 'main': async () => {} });
}
