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

import * as Lib from '@litert/utils-object/functions/IsClassConstructor';
import { expectExactType } from '@litert/utils-test/functions/ExpectExactType';

/**
 * Narrow unknown values to constructors without requiring a typed input.
 *
 * @covers @litert/utils-object/functions/IsClassConstructor#isClassConstructor
 */
export function caseConstructorNarrowing(value: unknown): void {

    const result = Lib.isClassConstructor(value);
    expectExactType<boolean, typeof result>();
    if (Lib.isClassConstructor(value)) {

        const instance = new value();
        expectExactType<unknown, typeof instance>();
    }
    // @ts-expect-error A value to inspect is required.
    Lib.isClassConstructor();
}
