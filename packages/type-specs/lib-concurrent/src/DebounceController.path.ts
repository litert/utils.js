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

import * as Lib from '@litert/concurrent/class/DebounceController';
import { expectExactType } from '@litert/utils-test/functions/ExpectExactType';

type IExpectedCallback = () => void;

interface IExpectedOptions {
    function: IExpectedCallback;
    delayMs: number;
    maxDelayMs?: number;
}

interface IExpectedEvents {
    'error': [error: unknown];
    'triggered': [];
}

/**
 * Debouncing retains its callback, option and event shapes, readonly delays and void control operations.
 * Invalid timing values, event payloads and writes to readonly delays must be rejected.
 * @covers @litert/concurrent/class/DebounceController#DebounceController
 * @covers @litert/concurrent/class/DebounceController#IDebounceOptions
 * @covers @litert/concurrent/class/DebounceController#IDebouncingFunction
 * @covers @litert/concurrent/class/DebounceController#IDebounceControllerEvents
 */
export function caseDebounceController(): void {

    expectExactType<IExpectedCallback, Lib.IDebouncingFunction>();
    expectExactType<IExpectedOptions, Lib.IDebounceOptions>();
    expectExactType<IExpectedEvents, Lib.IDebounceControllerEvents>();
    const options: Lib.IDebounceOptions = { 'function': (): void => {}, 'delayMs': 10 };
    const controller = new Lib.DebounceController(options);
    expectExactType<number, typeof controller.delayMs>();
    expectExactType<number, typeof controller.maxDelayMs>();
    const scheduled = controller.isScheduled();
    const schedule = controller.schedule();
    const cancel = controller.cancel();
    const immediate = controller.callNow();
    const wrapped = Lib.DebounceController.wrap(options);
    expectExactType<boolean, typeof scheduled>();
    expectExactType<void, typeof schedule>();
    expectExactType<void, typeof cancel>();
    expectExactType<void, typeof immediate>();
    expectExactType<IExpectedCallback, typeof wrapped>();
    controller.on('error', error => {

        expectExactType<unknown, typeof error>();
    });
    controller.emit('triggered');
    // @ts-expect-error Delays are readonly public properties.
    controller.delayMs = 20;
    // @ts-expect-error Maximum delay is readonly too.
    controller.maxDelayMs = 30;
    // @ts-expect-error Triggered has no payload arguments.
    controller.emit('triggered', true);
    // @ts-expect-error Delay options accept numbers only.
    new Lib.DebounceController({ 'function': (): void => {}, 'delayMs': '10' });
}
