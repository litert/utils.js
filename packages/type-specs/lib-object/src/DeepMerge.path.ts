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

import * as Lib from '@litert/utils-object/functions/DeepMerge';
import { expectExactType } from '@litert/utils-test/functions/ExpectExactType';

interface ILeft {

    nested: { id: number; };
}
interface IRight {

    nested: { name: string; };
}
interface IMerged {

    nested: { id: number; name: string; };
}

/**
 * Merge nested property types and preserve the exported merge helpers.
 *
 * @covers @litert/utils-object/functions/DeepMerge#deepMerge
 * @covers @litert/utils-object/functions/DeepMerge#IMergeArray
 * @covers @litert/utils-object/functions/DeepMerge#IMergeObject
 * @covers @litert/utils-object/functions/DeepMerge#IDeepMergeOptions
 */
export function caseMergedShapes(): void {

    const options: Lib.IDeepMergeOptions = { 'arrayAsValue': false, 'nullAsEmptyObject': true };
    const result = Lib.deepMerge({ 'nested': { 'id': 1 } }, { 'nested': { 'name': 'new' } }, options);
    const defaults: Lib.IDeepMergeOptions = {};
    expectExactType<IMerged, typeof result>();
    expectExactType<IMerged, Lib.IMergeObject<ILeft, IRight>>();
    expectExactType<Array<IMerged['nested']>, Lib.IMergeArray<Array<ILeft['nested']>, Array<IRight['nested']>>>();
    expectExactType<Array<string | number>, Lib.IMergeArray<number[], string[]>>();
    expectExactType<boolean | undefined, Lib.IDeepMergeOptions['arrayAsValue']>();
    expectExactType<boolean | undefined, Lib.IDeepMergeOptions['nullAsEmptyObject']>();
    void defaults;
    // @ts-expect-error Null does not satisfy the object constraint.
    Lib.deepMerge(null, {});
    // @ts-expect-error Merge options accept boolean switches.
    Lib.deepMerge({}, {}, { 'arrayAsValue': 'yes' });
    // @ts-expect-error Merge array helpers require array type arguments.
    expectExactType<never, Lib.IMergeArray<number, string[]>>();
}
