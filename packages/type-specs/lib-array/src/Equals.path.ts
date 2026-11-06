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

import * as Lib from '@litert/utils-array/functions/Equals';
import { expectExactType } from '@litert/utils-test/functions/ExpectExactType';

/**
 * Primitive and explicit object comparisons return boolean; object arrays need a comparator.
 *
 * @covers @litert/utils-array/functions/Equals#equals
 */
export function caseEquals(): void {

    const primitive = Lib.equals([1], [2]);
    const keyed = Lib.equals([{ id: 1 }], [{ id: 2 }], (a, b) => a.id === b.id);
    const identity = Lib.equals([{ id: 1 }], [{ id: 2 }], null);
    expectExactType<boolean, typeof primitive>();
    expectExactType<boolean, typeof keyed>();
    expectExactType<boolean, typeof identity>();
    // @ts-expect-error Object comparisons require a comparator or null.
    Lib.equals([{ id: 1 }], [{ id: 2 }]);
}

interface IEqualityRow {

    id: number;
}

/**
 * Infer both comparator inputs from readonly arrays and require a boolean result.
 *
 * @covers @litert/utils-array/functions/Equals#equals
 */
export function caseComparatorTypes(): void {

    const values: readonly IEqualityRow[] = [{ 'id': 1 }];
    const result = Lib.equals<IEqualityRow>(values, values, (left, right) => {

        expectExactType<IEqualityRow, typeof left>();
        expectExactType<IEqualityRow, typeof right>();
        return left.id === right.id;
    });
    expectExactType<boolean, typeof result>();
    // @ts-expect-error Equality comparators must return boolean.
    Lib.equals(values, values, () => 1);
    // @ts-expect-error Comparator inputs must match the element type.
    Lib.equals<IEqualityRow>(values, values, (left: string, right: string) => left === right);
}
