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

import * as Lib from '@litert/utils-async/functions/SleepUntil';
import { expectExactType } from '@litert/utils-test/functions/ExpectExactType';

/**
 * An optional AbortSignal accompanies a numeric timestamp and the result is Promise<void>.
 *
 * @covers @litert/utils-async/functions/SleepUntil#sleepUntil
 */
export function caseSleepUntil(): void {

    const result = Lib.sleepUntil(10);
    const signalled = Lib.sleepUntil(10, new AbortController().signal);
    expectExactType<Promise<void>, typeof result>();
    expectExactType<Promise<void>, typeof signalled>();
    // @ts-expect-error The delay or timestamp must be numeric.
    Lib.sleepUntil('10');
    // @ts-expect-error The optional signal must be an AbortSignal.
    Lib.sleepUntil(10, {});
}
