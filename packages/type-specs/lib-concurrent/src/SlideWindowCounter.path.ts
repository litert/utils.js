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

import * as Lib from '@litert/concurrent/class/SlideWindowCounter';
import { expectExactType } from '@litert/utils-test/functions/ExpectExactType';
import { expectType } from '@litert/utils-test/functions/ExpectType';

interface IExpectedOptions {
    windowSizeMs?: number;
    windowQty?: number;
}

/**
 * Sliding counters accept optional numeric windows and steps and expose readonly numeric configuration.
 * Wrong steps and writes to readonly fields must fail compilation.
 * @covers @litert/concurrent/class/SlideWindowCounter#SlideWindowCounter
 * @covers @litert/concurrent/class/SlideWindowCounter#ISlideWindowCounterOptions
 */
export function caseSlideWindowCounter(): void {

    expectExactType<IExpectedOptions, Lib.ISlideWindowCounterOptions>();
    const empty = new Lib.SlideWindowCounter();
    const counter = new Lib.SlideWindowCounter({ 'windowSizeMs': 1000, 'windowQty': 3 });
    expectExactType<number, typeof counter.windowSize>();
    expectExactType<number, typeof counter.windowQty>();
    const total = counter.getTotal();
    const windows = counter.getWindows();
    const one = counter.increase();
    const multiple = counter.increase(3);
    const reset = counter.reset();
    expectExactType<number, typeof total>();
    expectExactType<number, typeof windows>();
    expectExactType<number, typeof one>();
    expectExactType<number, typeof multiple>();
    expectExactType<void, typeof reset>();
    expectType<Lib.SlideWindowCounter>(empty);
    // @ts-expect-error Counter configuration is readonly.
    counter.windowSize = 100;
    // @ts-expect-error Window quantity is readonly.
    counter.windowQty = 5;
    // @ts-expect-error Increment steps must be numeric.
    counter.increase('2');
    // @ts-expect-error Window options must be numeric.
    new Lib.SlideWindowCounter({ 'windowQty': '3' });
}
