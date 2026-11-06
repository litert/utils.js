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

import * as Lib from '@litert/utils-test/functions/AutoTickMs';
import { expectExactType } from '@litert/utils-test/functions/ExpectExactType';

import type { TestContext } from 'node:test';

/**
 * Retain Promise result inference for supplied and produced tasks.
 *
 * @covers @litert/utils-test/functions/AutoTickMs#autoTickMs
 * @covers @litert/utils-test/functions/AutoTickMs#IAutoTickMsOptions
 */
export function caseTaskResults(context: TestContext): void {

    const promised = Lib.autoTickMs(context, Promise.resolve(42));
    const produced = Lib.autoTickMs(context, async () => 'ready', { 'tickMs': 5 });
    const explicit = Lib.autoTickMs<boolean>(context, Promise.resolve(true));
    expectExactType<Promise<number>, typeof promised>();
    expectExactType<Promise<string>, typeof produced>();
    expectExactType<Promise<boolean>, typeof explicit>();
    // @ts-expect-error The task must be a Promise or a Promise-producing callback.
    Lib.autoTickMs(context, 42);
    // @ts-expect-error A synchronous callback is not an asynchronous task.
    Lib.autoTickMs(context, () => 42);
    // @ts-expect-error The requested result type must match the task result.
    Lib.autoTickMs<string>(context, Promise.resolve(42));
    // @ts-expect-error The context must expose the Node test context contract.
    Lib.autoTickMs({}, Promise.resolve(42));

    const defaults: Lib.IAutoTickMsOptions = {};
    const options: Lib.IAutoTickMsOptions = { 'tickMs': 10 };
    expectExactType<number | undefined, Lib.IAutoTickMsOptions['tickMs']>();
    void defaults;
    void options;
    // @ts-expect-error The tick interval must be numeric.
    Lib.autoTickMs(context, Promise.resolve(42), { 'tickMs': 'fast' });
}
