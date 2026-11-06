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

import * as Lib from '@litert/utils-test/functions/WithEnv';
import { expectExactType } from '@litert/utils-test/functions/ExpectExactType';

/**
 * Retain synchronous, asynchronous and literal callback results.
 *
 * @covers @litert/utils-test/functions/WithEnv#withEnv
 */
export function caseCallbackResult(): void {

    const sync = Lib.withEnv({ 'MODE': 'test', 'REMOVED': undefined }, () => 42);
    const asyncResult = Lib.withEnv({}, async () => 'ready');
    const literal = Lib.withEnv({}, (): 'ready' => 'ready');
    expectExactType<number, typeof sync>();
    expectExactType<Promise<string>, typeof asyncResult>();
    expectExactType<'ready', typeof literal>();
    // @ts-expect-error Environment values must be strings or undefined.
    Lib.withEnv({ 'PORT': 8080 }, () => true);
    // @ts-expect-error The callback must be callable without arguments.
    Lib.withEnv({}, (required: string) => required);
    // @ts-expect-error The callback argument is required.
    Lib.withEnv({});
}
