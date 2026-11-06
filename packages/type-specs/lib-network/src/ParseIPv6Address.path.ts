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

import * as Lib from '@litert/utils-network/functions/ParseIPv6Address';
import { expectExactType } from '@litert/utils-test/functions/ExpectExactType';

/**
 * IPv6 parsing returns string segments or numeric words and rejects invalid argument types.
 *
 * @covers @litert/utils-network/functions/ParseIPv6Address#parseIPv6Address
 * @covers @litert/utils-network/functions/ParseIPv6Address#parseIPv6AddressToUInt16Array
 */
export function caseParseIPv6Address(): void {

    const segments = Lib.parseIPv6Address('::1', true);
    const numbers = Lib.parseIPv6AddressToUInt16Array('::1');
    expectExactType<string[], typeof segments>();
    expectExactType<number[], typeof numbers>();
    // @ts-expect-error Parsing hexadecimal segments requires a padding option.
    Lib.parseIPv6Address('::1');
    // @ts-expect-error Numeric segments are parsed from a string address.
    Lib.parseIPv6AddressToUInt16Array(123);
}
