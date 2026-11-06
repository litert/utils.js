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

import * as Lib from '@litert/utils-array/functions/Diff';
import { expectExactType } from '@litert/utils-test/functions/ExpectExactType';

interface IRow {

    id: number;
}

/**
 * Array differences preserve literal unions and accept an object key selector or null.
 *
 * @covers @litert/utils-array/functions/Diff#diff
 */
export function caseDiff(): void {

    const primitive = Lib.diff([1], [2]);
    const keyed = Lib.diff([{ id: 1 }], [{ id: 2 }], x => x.id);
    const identity = Lib.diff([{ id: 1 }], [{ id: 2 }], null);
    expectExactType<Array<1 | 2>, typeof primitive>();
    expectExactType<IRow[], typeof keyed>();
    expectExactType<IRow[], typeof identity>();
    // @ts-expect-error Object elements require a key selector or null.
    Lib.diff([{ id: 1 }], [{ id: 2 }]);
}

/**
 * Retain explicit generic element types, readonly inputs and selector parameter inference.
 *
 * @covers @litert/utils-array/functions/Diff#diff
 */
export function caseGenericSelectors(): void {

    const values: readonly IRow[] = [{ 'id': 1 }];
    const result = Lib.diff<IRow>(values, values, row => {

        expectExactType<IRow, typeof row>();
        return row.id;
    });
    expectExactType<IRow[], typeof result>();
    // @ts-expect-error Selectors must accept array elements.
    Lib.diff<IRow>(values, values, (row: string) => row);
    // @ts-expect-error The second operand must be an array.
    Lib.diff(values, 1, null);
}
