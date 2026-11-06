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

import * as Lib from '@litert/utils-object/functions/GetPropertyByPath';
import { expectExactType } from '@litert/utils-test/functions/ExpectExactType';

interface IPathOptions {

    defaultValue?: unknown;
}

/**
 * Accept string and parsed paths while keeping dynamic results unknown.
 *
 * @covers @litert/utils-object/functions/GetPropertyByPath#getPropertyByPath
 * @covers @litert/utils-object/functions/GetPropertyByPath#IGetPropertyByPathOptions
 */
export function casePathInputs(): void {

    const options: Lib.IGetPropertyByPathOptions = { 'defaultValue': 'missing' };
    const defaults: Lib.IGetPropertyByPathOptions = {};
    const textual = Lib.getPropertyByPath({ 'name': 'invoice' }, '$.name');
    const parsed = Lib.getPropertyByPath({ 'ids': [1] }, ['ids', 0], options);
    expectExactType<unknown, typeof textual>();
    expectExactType<unknown, typeof parsed>();
    expectExactType<unknown, Lib.IGetPropertyByPathOptions['defaultValue']>();
    expectExactType<IPathOptions, Lib.IGetPropertyByPathOptions>();
    void defaults;
    // @ts-expect-error The path cannot be a number.
    Lib.getPropertyByPath({}, 1);
    // @ts-expect-error Parsed path segments cannot be symbols.
    Lib.getPropertyByPath({}, [Symbol('id')]);
}
