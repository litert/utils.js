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

import * as Lib from '@litert/utils/namespaces/Network';
import * as Expected from '@litert/utils-network';
import { expectExactType } from '@litert/utils-test/functions/ExpectExactType';

/**
 * Verify the Network namespace exposes the expected partial module.
 * Representative exports identify the module; detailed contracts live in lib-network.
 *
 * @covers @litert/utils/namespaces/Network#*
 */
export function caseNetworkModule(): void {

    expectExactType<typeof Expected, typeof Lib>();
    expectExactType<typeof Expected.parseIPv6Address, typeof Lib.parseIPv6Address>();
    expectExactType<typeof Expected.isValidIPv4Address, typeof Lib.isValidIPv4Address>();
}
