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
import * as Lib from '@litert/utils-ts-types/errors';
import { expectExactType } from '@litert/utils-test/functions/ExpectExactType';

interface IErrorContext {

    id: number;
}

/**
 * Retain generic readonly error context, unknown origin and Error inheritance.
 *
 * @covers @litert/utils-ts-types/errors#UtilityError
 */
export function caseUtilityErrorMembers(): void {

    const error = new Lib.UtilityError<IErrorContext>('invalid_invoice', 'Invalid invoice.', { 'id': 1 });
    const originated = new Lib.UtilityError('failed', 'Failure.', { 'operation': 'save' }, new Error());
    const base: Error = error;
    expectExactType<IErrorContext, typeof error.context>();
    expectExactType<unknown, typeof originated.origin>();
    expectExactType<string, typeof error.name>();
    expectExactType<string, typeof error.message>();
    expectExactType<unknown, typeof error.cause>();
    expectExactType<string | undefined, typeof error.stack>();
    expectExactType<Record<string | number | symbol, any>, Lib.UtilityError['context']>();
    void base;
    // @ts-expect-error Context is readonly.
    error.context = { 'id': 2 };
    // @ts-expect-error Origin is readonly.
    error.origin = null;
    // @ts-expect-error Explicit generic context properties must match.
    new Lib.UtilityError<IErrorContext>('failed', 'Failure.', { 'id': 'wrong' });
    // @ts-expect-error The context argument is required.
    new Lib.UtilityError('failed', 'Failure.');
}
