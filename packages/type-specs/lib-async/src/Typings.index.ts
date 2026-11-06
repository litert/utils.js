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

import * as Lib from '@litert/utils-async';
import { expectExactType } from '@litert/utils-test/functions/ExpectExactType';

/**
 * Promise resolver and rejecter accept the corresponding generic values.
 *
 * @covers @litert/utils-async#IPromiseResolver
 * @covers @litert/utils-async#IPromiseRejecter
 */
export function caseTypings(): void {

    const resolve: Lib.IPromiseResolver<number> = () => {};
    const reject: Lib.IPromiseRejecter<string> = () => {};
    resolve(1);
    resolve(Promise.resolve(1));
    resolve();
    reject('error');
    // @ts-expect-error A resolved value must match the generic type.
    resolve('wrong');
    // @ts-expect-error A rejected value must match the generic type.
    reject(1);
    expectExactType<void, ReturnType<typeof resolve>>();
}

type IResolver<T> = (value?: T | PromiseLike<T>) => void;
type IRejecter<T> = (reason: T) => void;

/**
 * Preserve unknown defaults, optional resolver values and required rejecter reasons.
 *
 * @covers @litert/utils-async#IPromiseResolver
 * @covers @litert/utils-async#IPromiseRejecter
 */
export function casePromiseCallableAliases(): void {

    expectExactType<IResolver<number>, Lib.IPromiseResolver<number>>();
    expectExactType<IRejecter<string>, Lib.IPromiseRejecter<string>>();
    expectExactType<IResolver<unknown>, Lib.IPromiseResolver>();
    expectExactType<IRejecter<unknown>, Lib.IPromiseRejecter>();
    const reject: Lib.IPromiseRejecter = () => {};
    // @ts-expect-error A rejecter reason is required even when its type is unknown.
    reject();
}
