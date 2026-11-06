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

import * as Lib from '@litert/utils-flow-control/functions/UseValueOr';
import { expectExactType } from '@litert/utils-test/functions/ExpectExactType';

/**
 * Preserve the selected value type across predicate and fallback.
 *
 * @covers @litert/utils-flow-control/functions/UseValueOr#useValueOr
 */
export function caseValueDomain(): void {

    const result = Lib.useValueOr<number>(1, value => {

        expectExactType<number, typeof value>();
        return value > 0;
    }, 0);
    expectExactType<number, typeof result>();
    // @ts-expect-error The predicate result must be boolean.
    Lib.useValueOr(1, () => 'yes', 0);
    // @ts-expect-error Fallback values must belong to the selected domain.
    Lib.useValueOr<number>(1, () => true, 'none');
}
