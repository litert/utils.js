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

import * as Lib from '@litert/utils-number/functions/RandomBetween';
import { expectExactType } from '@litert/utils-test/functions/ExpectExactType';

/**
 * Require numeric bounds and produce a number.
 *
 * @covers @litert/utils-number/functions/RandomBetween#randomBetween
 */
export function caseNumericRange(): void {

    const result = Lib.randomBetween(1, 10);
    expectExactType<number, typeof result>();
    // @ts-expect-error Both bounds must be numbers.
    Lib.randomBetween('1', 10);
    // @ts-expect-error The upper bound is required.
    Lib.randomBetween(1);
}
