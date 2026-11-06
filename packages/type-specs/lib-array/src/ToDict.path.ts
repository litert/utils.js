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

import * as Lib from '@litert/utils-array/functions/ToDict';
import { expectExactType } from '@litert/utils-test/functions/ExpectExactType';

interface IRow {

    id: string;
    total: number;
}

/**
 * Property and callback selectors preserve object values across all property key types.
 *
 * @covers @litert/utils-array/functions/ToDict#toDict
 */
export function caseToDict(): void {

    const rows = [{ id: 'one', total: 1 }];
    const byKey = Lib.toDict(rows, 'id');
    const bySelector = Lib.toDict(rows, row => row.id);
    expectExactType<Record<string | number | symbol, IRow>, typeof byKey>();
    expectExactType<Record<string | number | symbol, IRow>, typeof bySelector>();
    // @ts-expect-error The property must exist on the input element.
    Lib.toDict(rows, 'missing');
}

/**
 * Accept numeric and symbol selector results without widening the value shape.
 *
 * @covers @litert/utils-array/functions/ToDict#toDict
 */
export function casePropertyKeySelectors(): void {

    const rows: readonly IRow[] = [{ 'id': 'one', 'total': 1 }];
    const numeric = Lib.toDict<IRow>(rows, row => row.total);
    const symbolic = Lib.toDict(rows, row => Symbol(row.id));
    expectExactType<Record<string | number | symbol, IRow>, typeof numeric>();
    expectExactType<Record<string | number | symbol, IRow>, typeof symbolic>();
    // @ts-expect-error Callback keys must be strings, numbers or symbols.
    Lib.toDict(rows, () => true);
    // @ts-expect-error The input must be an array.
    Lib.toDict({ 'id': 'one' }, 'id');
    // @ts-expect-error A key or selector is required.
    Lib.toDict(rows);
}
