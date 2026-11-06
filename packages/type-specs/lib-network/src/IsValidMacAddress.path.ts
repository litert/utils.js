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

import * as Lib from '@litert/utils-network/functions/IsValidMacAddress';
import { expectExactType } from '@litert/utils-test/functions/ExpectExactType';

/**
 * MAC address validation accepts strings and returns boolean.
 *
 * @covers @litert/utils-network/functions/IsValidMacAddress#isValidMacAddress
 */
export function caseIsValidMacAddress(): void {

    const result = Lib.isValidMacAddress('::1');
    expectExactType<boolean, typeof result>();
    // @ts-expect-error Address input must be a string.
    Lib.isValidMacAddress(123);
}
