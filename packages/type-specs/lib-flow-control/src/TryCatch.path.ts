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

import * as Lib from '@litert/utils-flow-control/functions/TryCatch';
import { expectExactType } from '@litert/utils-test/functions/ExpectExactType';

/**
 * Preserve synchronous success, recovery, never and option contracts.
 *
 * @covers @litert/utils-flow-control/functions/TryCatch#tryCatch
 * @covers @litert/utils-flow-control/functions/TryCatch#ITryCatchOptions
 * @covers @litert/utils-flow-control/functions/TryCatch#ITryCatchResult
 */
export function caseSynchronousResults(): void {

    const options: Lib.ITryCatchOptions<number, string, void> = {
        'try': () => 1,
        'catch': error => {

            expectExactType<unknown, typeof error>();
            return 'recovered';
        },
        'finally': () => {},
    };
    const result = Lib.tryCatch(options);
    expectExactType<number | string, typeof result>();
    expectExactType<number | string, Lib.ITryCatchResult<number, string, void>>();
    expectExactType<number, Lib.ITryCatchResult<number, never, void>>();
    expectExactType<string, Lib.ITryCatchResult<never, string, void>>();
    expectExactType<never, Lib.ITryCatchResult<never, never, void>>();
    const explicit = Lib.tryCatch<number>({ 'try': () => 1, 'catch': () => { throw new Error(); } });
    expectExactType<number, typeof explicit>();
    // @ts-expect-error A catch callback is required.
    Lib.tryCatch({ 'try': () => 1 });
    // @ts-expect-error Finally callbacks cannot return a number.
    Lib.tryCatch<number, string, number>({ 'try': () => 1, 'catch': () => 'error', 'finally': () => 1 });
}
/**
 * Wrap results when try, catch or finally introduces a Promise.
 *
 * @covers @litert/utils-flow-control/functions/TryCatch#tryCatch
 * @covers @litert/utils-flow-control/functions/TryCatch#ITryCatchResult
 */
export function caseAsynchronousResults(): void {

    const success = Lib.tryCatch({ 'try': async () => 1, 'catch': () => 'error' });
    const recovery = Lib.tryCatch({ 'try': () => 1, 'catch': async () => 'error' });
    const finalization = Lib.tryCatch({ 'try': () => 1, 'catch': () => 'error', 'finally': async () => {} });
    expectExactType<Promise<number> | Promise<string>, typeof success>();
    expectExactType<Promise<number> | Promise<string>, typeof recovery>();
    expectExactType<Promise<number> | Promise<string>, typeof finalization>();
    expectExactType<Promise<never>, Lib.ITryCatchResult<never, never, Promise<void>>>();
    expectExactType<Promise<string>, Lib.ITryCatchResult<Promise<never>, string, void>>();
}
