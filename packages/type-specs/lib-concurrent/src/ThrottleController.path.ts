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

import * as Lib from '@litert/concurrent/class/ThrottleController';
import { expectExactType } from '@litert/utils-test/functions/ExpectExactType';
import { expectType } from '@litert/utils-test/functions/ExpectType';

type IExpectedCallback = (id: number, label?: string) => Promise<string>;

/**
 * Throttling infers argument tuples and promised results; wrapping retains the full async function type.
 * Synchronous functions and incompatible call-id parameters or results must be rejected.
 * @covers @litert/concurrent/class/ThrottleController#ThrottleController
 */
export function caseThrottleController(): void {

    const callback: IExpectedCallback = async (id, label) => `${id}:${label ?? ''}`;
    const controller = new Lib.ThrottleController(callback, (id, label) => {

        expectExactType<number, typeof id>();
        expectExactType<string | undefined, typeof label>();
        return String(id);
    });
    const result = controller.call(1, 'order');
    const optional = controller.call(2);
    const wrapped = Lib.ThrottleController.wrap(callback, null);
    const defaultKey = new Lib.ThrottleController(callback, null);
    expectExactType<Promise<string>, typeof result>();
    expectExactType<Promise<string>, typeof optional>();
    expectExactType<IExpectedCallback, typeof wrapped>();
    expectType<Lib.ThrottleController<IExpectedCallback>>(defaultKey);
    // @ts-expect-error Throttled calls retain the numeric argument.
    controller.call('order');
    // @ts-expect-error A key maker or explicit null is required.
    new Lib.ThrottleController(callback);
    // @ts-expect-error The function must return a Promise.
    new Lib.ThrottleController((id: number): string => String(id), null);
    // @ts-expect-error Call identifiers must be strings.
    new Lib.ThrottleController(callback, (): number => 1);
    // @ts-expect-error A key maker must accept the function's actual argument types.
    new Lib.ThrottleController(callback, (id: string): string => id);
    // @ts-expect-error Wrapping also requires an asynchronous function.
    Lib.ThrottleController.wrap((): number => 1, null);
}
