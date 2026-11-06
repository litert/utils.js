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

import * as Lib from '@litert/utils-network/functions/NormalizeIPv6Address';
import { expectExactType } from '@litert/utils-test/functions/ExpectExactType';

/**
 * IPv6 normalization requires a boolean padding option and returns a string.
 *
 * @covers @litert/utils-network/functions/NormalizeIPv6Address#normalizeIPv6Address
 */
export function caseNormalizeIPv6Address(): void {

    const result = Lib.normalizeIPv6Address('::1', true);
    expectExactType<string, typeof result>();
    // @ts-expect-error The padding option is required and is boolean.
    Lib.normalizeIPv6Address('::1');
    // @ts-expect-error The padding option cannot be a string.
    Lib.normalizeIPv6Address('::1', 'yes');
}
