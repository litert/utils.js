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

import * as Lib from '@litert/utils-object/functions/GetConstructor';
import { expectExactType } from '@litert/utils-test/functions/ExpectExactType';

class Invoice {

    public id = 1;
}

/**
 * Preserve the instance type of the returned constructor.
 *
 * @covers @litert/utils-object/functions/GetConstructor#getConstructor
 */
export function caseConstructorResult(): void {

    const constructor = Lib.getConstructor(new Invoice());
    const recreated = new constructor();
    expectExactType<Invoice, typeof recreated>();
    const accepts: new (...args: any[]) => Invoice = constructor;
    void accepts;
    // @ts-expect-error An input value is required.
    Lib.getConstructor();
}
