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

import * as Lib from '@litert/utils';
import * as Expected from '@litert/utils-ts-types';
import { expectExactType } from '@litert/utils-test/functions/ExpectExactType';

/**
 * Verify flat bundle exports correspond to their original partial exports.
 * Detailed API contracts are checked in the partial specification package.
 *
 * @covers @litert/utils#UtilityError
 * @covers @litert/utils#IObject
 * @covers @litert/utils#IDict
 * @covers @litert/utils#IFunction
 * @covers @litert/utils#IAsyncFunction
 * @covers @litert/utils#IConstructor
 * @covers @litert/utils#IBasicType
 * @covers @litert/utils#IAdvancedType
 * @covers @litert/utils#IInstanceOf
 * @covers @litert/utils#IDeepPartial
 * @covers @litert/utils#IDeepReadonly
 * @covers @litert/utils#IElementOfArray
 * @covers @litert/utils#IMaybeAsync
 * @covers @litert/utils#IMaybeArray
 * @covers @litert/utils#IMaybeVoid
 * @covers @litert/utils#INullable
 * @covers @litert/utils#IToPromise
 * @covers @litert/utils#IfIsAny
 * @covers @litert/utils#IfIsNever
 */
export function caseTsTypesReExports(): void {

    expectExactType<typeof Expected.UtilityError, typeof Lib.UtilityError>();
    expectExactType<Expected.IObject, Lib.IObject>();
    expectExactType<Expected.IDict, Lib.IDict>();
    expectExactType<Expected.IFunction, Lib.IFunction>();
    expectExactType<Expected.IAsyncFunction, Lib.IAsyncFunction>();
    expectExactType<Expected.IConstructor, Lib.IConstructor>();
    expectExactType<Expected.IBasicType, Lib.IBasicType>();
    expectExactType<Expected.IAdvancedType, Lib.IAdvancedType>();
    expectExactType<Expected.IInstanceOf<number>, Lib.IInstanceOf<number>>();
    expectExactType<Expected.IDeepPartial<Expected.IObject>, Lib.IDeepPartial<Expected.IObject>>();
    expectExactType<Expected.IDeepReadonly<Expected.IObject>, Lib.IDeepReadonly<Expected.IObject>>();
    expectExactType<Expected.IElementOfArray<number[]>, Lib.IElementOfArray<number[]>>();
    expectExactType<Expected.IMaybeAsync<number>, Lib.IMaybeAsync<number>>();
    expectExactType<Expected.IMaybeArray<number>, Lib.IMaybeArray<number>>();
    expectExactType<Expected.IMaybeVoid<number>, Lib.IMaybeVoid<number>>();
    expectExactType<Expected.INullable<number>, Lib.INullable<number>>();
    expectExactType<Expected.IToPromise<number>, Lib.IToPromise<number>>();
    expectExactType<Expected.IfIsAny<unknown, 1, 0>, Lib.IfIsAny<unknown, 1, 0>>();
    expectExactType<Expected.IfIsNever<unknown, 1, 0>, Lib.IfIsNever<unknown, 1, 0>>();
}
