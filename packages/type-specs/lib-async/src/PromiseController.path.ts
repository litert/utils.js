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

import * as Lib from '@litert/utils-async/class/PromiseController';
import { expectExactType } from '@litert/utils-test/functions/ExpectExactType';

/**
 * Resolver and rejecter parameters follow their respective generic types.
 *
 * @covers @litert/utils-async/class/PromiseController#PromiseController
 */
export function casePromiseController(): void {

    const controller = new Lib.PromiseController<number, string>(100);
    const result = controller.promise;
    const defaultController = new Lib.PromiseController();
    const defaultPromise = defaultController.promise;
    expectExactType<Promise<unknown>, typeof defaultPromise>();
    const resolved = controller.resolve(1);
    const rejected = controller.reject('failure');
    expectExactType<Promise<number>, typeof result>();
    expectExactType<void, typeof resolved>();
    expectExactType<void, typeof rejected>();
    // @ts-expect-error Resolver values must match the promise type.
    controller.resolve('wrong');
    // @ts-expect-error Rejecter values must match the error type.
    controller.reject(1);
}

type IUnknownResolve = (value?: unknown | PromiseLike<unknown>) => void;
type IUnknownReject = (reason: unknown) => void;
type INumberResolve = (value?: number | PromiseLike<number>) => void;

/**
 * Keep default unknown resolver/rejecter types and readonly controller properties.
 *
 * @covers @litert/utils-async/class/PromiseController#PromiseController
 */
export function casePromiseDefaultsAndReadonly(): void {

    const defaults = new Lib.PromiseController();
    const partial = new Lib.PromiseController<number>();
    expectExactType<IUnknownResolve, typeof defaults.resolve>();
    expectExactType<IUnknownReject, typeof defaults.reject>();
    expectExactType<IUnknownReject, typeof partial.reject>();
    expectExactType<INumberResolve, typeof partial.resolve>();
    // @ts-expect-error The controlled Promise is readonly.
    defaults.promise = Promise.resolve(1);
    // @ts-expect-error The resolver is readonly.
    defaults.resolve = () => {};
    // @ts-expect-error The rejecter is readonly.
    defaults.reject = () => {};
    // @ts-expect-error A timeout must be numeric.
    new Lib.PromiseController('100');
}
