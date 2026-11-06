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

import type * as Ts from '@litert/utils-ts-types';
import * as Lib from '@litert/utils-array/functions/Deduplicate';
import { expectExactType } from '@litert/utils-test/functions/ExpectExactType';

interface IRow {

    id: number;
}

/**
 * Basic arrays preserve literal unions; object arrays require a key selector or null.
 *
 * @covers @litert/utils-array/functions/Deduplicate#deduplicate
 * @covers @litert/utils-array/functions/Deduplicate#IDeduplicateFn
 */
export function caseDeduplicate(): void {

    const basic = Lib.deduplicate([1, 2]);
    const keyed = Lib.deduplicate([{ id: 1 }], x => x.id);
    const identity = Lib.deduplicate([{ id: 1 }], null);
    expectExactType<Array<1 | 2>, typeof basic>();
    expectExactType<IRow[], typeof keyed>();
    expectExactType<IRow[], typeof identity>();
    const compatible: Lib.IDeduplicateFn = Lib.deduplicate;
    void compatible;
    // @ts-expect-error Object elements require a key selector or null.
    Lib.deduplicate([{ id: 1 }]);
}

interface IDeduplicateContract {

    <T extends Ts.IBasicType>(items: readonly T[], makeKey?: (value: T) => unknown): T[];
    <T extends Ts.IAdvancedType>(items: readonly T[], makeKey: ((value: T) => unknown) | null): T[];
}

/**
 * Preserve both generic overloads independently in the function and its legacy alias.
 *
 * @covers @litert/utils-array/functions/Deduplicate#deduplicate
 * @covers @litert/utils-array/functions/Deduplicate#IDeduplicateFn
 */
export function caseDeduplicateCallable(): void {

    expectExactType<IDeduplicateContract, typeof Lib.deduplicate>();
    expectExactType<IDeduplicateContract, Lib.IDeduplicateFn>();
    const readonlyRows: readonly IRow[] = [{ 'id': 1 }];
    const keyed = Lib.deduplicate<IRow>(readonlyRows, row => {

        expectExactType<IRow, typeof row>();
        return Symbol(String(row.id));
    });
    expectExactType<IRow[], typeof keyed>();
    // @ts-expect-error Selectors must accept the actual element type.
    Lib.deduplicate<IRow>(readonlyRows, (row: string) => row);
    // @ts-expect-error Advanced arrays cannot omit their selector by passing undefined.
    Lib.deduplicate<IRow>(readonlyRows, undefined);
}
