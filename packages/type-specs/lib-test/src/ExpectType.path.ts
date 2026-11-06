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

/* eslint-disable @typescript-eslint/no-explicit-any -- Verify public any defaults and any/unknown/never distinctions. */
import * as Lib from '@litert/utils-test/functions/ExpectType';
import { expectExactType } from '@litert/utils-test/functions/ExpectExactType';

interface IAssignableSpecialInputs {

    anyValue: any;
    neverValue: never;
    unknownValue: unknown;
}

interface IIdentified {

    id: number;
}

/**
 * Accept narrower values and reject values outside the written contract.
 *
 * @covers @litert/utils-test/functions/ExpectType#expectType
 */
export function caseAssignableValues(): void {

    const actual = { 'id': 1, 'name': 'invoice' };
    const checked = Lib.expectType<IIdentified>(actual);
    expectExactType<void, typeof checked>();
    Lib.expectType<number | string>(1);
    // @ts-expect-error A number is not assignable to the requested string type.
    Lib.expectType<string>(1);
    // @ts-expect-error The expected shape requires an id.
    Lib.expectType<IIdentified>({ 'name': 'invoice' });
    // @ts-expect-error The value argument is required.
    Lib.expectType<number>();
    // @ts-expect-error Only one value argument is accepted.
    Lib.expectType<number>(1, 2);
}
/**
 * Preserve normal TypeScript assignability for any, never and unknown.
 *
 * @covers @litert/utils-test/functions/ExpectType#expectType
 */
export function caseAssignableSpecialTypes(inputs: IAssignableSpecialInputs): void {

    Lib.expectType<string>(inputs.anyValue);
    Lib.expectType<string>(inputs.neverValue);
    Lib.expectType<unknown>(inputs.unknownValue);
    Lib.expectType<never>(inputs.neverValue);
    // @ts-expect-error Unknown must be narrowed before assignment to string.
    Lib.expectType<string>(inputs.unknownValue);
    // @ts-expect-error Number is not assignable to never.
    Lib.expectType<never>(1);
}
