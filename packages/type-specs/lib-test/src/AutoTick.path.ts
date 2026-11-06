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

import * as Lib from '@litert/utils-test/functions/AutoTick';
import { expectExactType } from '@litert/utils-test/functions/ExpectExactType';

import type { TestContext } from 'node:test';

/**
 * Retain Promise result inference for supplied and produced tasks.
 *
 * @covers @litert/utils-test/functions/AutoTick#autoTick
 */
export function caseTaskResults(context: TestContext): void {

    const promised = Lib.autoTick(context, Promise.resolve(42));
    const produced = Lib.autoTick(context, async () => 'ready');
    const explicit = Lib.autoTick<boolean>(context, Promise.resolve(true));
    expectExactType<Promise<number>, typeof promised>();
    expectExactType<Promise<string>, typeof produced>();
    expectExactType<Promise<boolean>, typeof explicit>();
    // @ts-expect-error The task must be a Promise or a Promise-producing callback.
    Lib.autoTick(context, 42);
    // @ts-expect-error A synchronous callback is not an asynchronous task.
    Lib.autoTick(context, () => 42);
    // @ts-expect-error The requested result type must match the task result.
    Lib.autoTick<string>(context, Promise.resolve(42));
    // @ts-expect-error The context must expose the Node test context contract.
    Lib.autoTick({}, Promise.resolve(42));
}
