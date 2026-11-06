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

import * as Lib from '@litert/utils-async/class/AbortTimeoutController';
import { expectExactType } from '@litert/utils-test/functions/ExpectExactType';

/**
 * Construction requires numeric timeout; signal is AbortSignal and operations return void.
 *
 * @covers @litert/utils-async/class/AbortTimeoutController#AbortTimeoutController
 */
export function caseAbortTimeoutController(): void {

    const controller = new Lib.AbortTimeoutController(100);
    const signal = controller.signal;
    const aborted = controller.abort('reason');
    const destroyed = controller.destroy();
    expectExactType<AbortSignal, typeof signal>();
    expectExactType<void, typeof aborted>();
    expectExactType<void, typeof destroyed>();
    // @ts-expect-error Timeouts are numbers.
    new Lib.AbortTimeoutController('100');
}

/**
 * Keep the signal readonly and the abort reason required while accepting arbitrary reasons.
 *
 * @covers @litert/utils-async/class/AbortTimeoutController#AbortTimeoutController
 */
export function caseReadonlyAbortSignal(): void {

    const controller = new Lib.AbortTimeoutController(10);
    controller.abort({ 'reason': 'closed' });
    controller.abort(undefined);
    // @ts-expect-error The signal cannot be replaced.
    controller.signal = new AbortController().signal;
    // @ts-expect-error The constructor requires its timeout.
    new Lib.AbortTimeoutController();
    // @ts-expect-error The declared abort reason is required.
    controller.abort();
}
