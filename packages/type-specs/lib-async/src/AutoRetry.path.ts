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

import * as Lib from '@litert/utils-async/functions/AutoRetry';
import { expectExactType } from '@litert/utils-test/functions/ExpectExactType';

/**
 * Retry result, context, callback and delay generator types remain connected.
 *
 * @covers @litert/utils-async/functions/AutoRetry#autoRetry
 * @covers @litert/utils-async/functions/AutoRetry#IRetryOptions
 * @covers @litert/utils-async/functions/AutoRetry#IRetryContext
 * @covers @litert/utils-async/functions/AutoRetry#IBeforeRetryCallback
 * @covers @litert/utils-async/functions/AutoRetry#DEFAULT_BEFORE_RETRY
 * @covers @litert/utils-async/functions/AutoRetry#IRetryDelayGenerator
 * @covers @litert/utils-async/functions/AutoRetry#IRetryDelayJitterFunction
 * @covers @litert/utils-async/functions/AutoRetry#IRetryDelayOptions
 * @covers @litert/utils-async/functions/AutoRetry#createExponentialBackoffDelayGenerator
 * @covers @litert/utils-async/functions/AutoRetry#fullJitter
 * @covers @litert/utils-async/functions/AutoRetry#equalJitter
 * @covers @litert/utils-async/functions/AutoRetry#compositeRetryDelayGenerator
 */
export function caseAutoRetry(): void {

    const options: Lib.IRetryOptions<string> = {
        maxRetries: 2,
        function(context): string {
            expectExactType<number, typeof context.retriedTimes>();
            expectExactType<unknown, typeof context.error>();
            expectExactType<AbortSignal | undefined, typeof context.signal>();
            return 'ready';
        },
        beforeRetry: Lib.DEFAULT_BEFORE_RETRY,
    };
    const beforeRetry: Lib.IBeforeRetryCallback = (context: Lib.IRetryContext) => {
        expectExactType<number, typeof context.retriedTimes>();
    };
    const retry = Lib.autoRetry(options);
    const promiseRetry = Lib.autoRetry({ maxRetries: 1, function: () => Promise.resolve(5), beforeRetry });
    expectExactType<Promise<number>, typeof promiseRetry>();
    const generator: Lib.IRetryDelayGenerator = Lib.createExponentialBackoffDelayGenerator(100, 2);
    const jitter: Lib.IRetryDelayJitterFunction = Lib.fullJitter;
    const delayOptions: Lib.IRetryDelayOptions = { delayGenerator: generator, jitter, maxDelay: 1000 };
    const delay = Lib.compositeRetryDelayGenerator(delayOptions);
    const wait = delay(1);
    const equal = Lib.equalJitter(10);
    expectExactType<Promise<string>, typeof retry>();
    expectExactType<number, typeof wait>();
    expectExactType<number, typeof equal>();
    // @ts-expect-error Retry options must include a maximum and a function.
    Lib.autoRetry({ maxRetries: 1 });
    // @ts-expect-error Retry attempts must be numeric.
    delay('one');
}

interface IRetryContextContract {

    readonly retriedTimes: number;
    readonly error: unknown;
    readonly signal?: AbortSignal;
}
type IBeforeRetryContract = (context: IRetryContextContract) => void | Promise<void>;
interface IRetryOptionsContract<T> {

    maxRetries: number;
    function: (context: IRetryContextContract) => T | Promise<T>;
    beforeRetry?: IBeforeRetryContract;
    signal?: AbortSignal;
}
type INumericTransform = (value: number) => number;
interface IDelayOptionsContract {

    delayGenerator: INumericTransform;
    jitter: INumericTransform;
    maxDelay: number;
}
type IExponentialFactory = (baseDelay?: number, factor?: number) => INumericTransform;

/**
 * Keep retry context readonly and preserve optional signals and asynchronous callback forms.
 *
 * @covers @litert/utils-async/functions/AutoRetry#IRetryContext
 * @covers @litert/utils-async/functions/AutoRetry#IRetryOptions
 * @covers @litert/utils-async/functions/AutoRetry#IBeforeRetryCallback
 * @covers @litert/utils-async/functions/AutoRetry#DEFAULT_BEFORE_RETRY
 * @covers @litert/utils-async/functions/AutoRetry#IRetryDelayGenerator
 * @covers @litert/utils-async/functions/AutoRetry#IRetryDelayJitterFunction
 * @covers @litert/utils-async/functions/AutoRetry#IRetryDelayOptions
 * @covers @litert/utils-async/functions/AutoRetry#autoRetry
 * @covers @litert/utils-async/functions/AutoRetry#createExponentialBackoffDelayGenerator
 * @covers @litert/utils-async/functions/AutoRetry#fullJitter
 * @covers @litert/utils-async/functions/AutoRetry#equalJitter
 * @covers @litert/utils-async/functions/AutoRetry#compositeRetryDelayGenerator
 */
export function caseRetryOptionShapes(): void {

    expectExactType<IRetryContextContract, Lib.IRetryContext>();
    expectExactType<IRetryOptionsContract<number>, Lib.IRetryOptions<number>>();
    expectExactType<IBeforeRetryContract, Lib.IBeforeRetryCallback>();
    expectExactType<IBeforeRetryContract, typeof Lib.DEFAULT_BEFORE_RETRY>();
    expectExactType<INumericTransform, Lib.IRetryDelayGenerator>();
    expectExactType<INumericTransform, Lib.IRetryDelayJitterFunction>();
    expectExactType<IDelayOptionsContract, Lib.IRetryDelayOptions>();
    expectExactType<IExponentialFactory, typeof Lib.createExponentialBackoffDelayGenerator>();
    expectExactType<INumericTransform, typeof Lib.fullJitter>();
    expectExactType<INumericTransform, typeof Lib.equalJitter>();
    const result = Lib.autoRetry<number>({ 'maxRetries': 2, 'function': () => 1, 'signal': new AbortController().signal });
    expectExactType<Promise<number>, typeof result>();
    // @ts-expect-error Retry cancellation requires an AbortSignal.
    Lib.autoRetry({ 'maxRetries': 1, 'function': () => 1, 'signal': {} });
    // @ts-expect-error Retry limits must be numeric.
    Lib.autoRetry({ 'maxRetries': '1', 'function': () => 1 });
    // @ts-expect-error Retry hooks return void or Promise<void>.
    Lib.autoRetry({ 'maxRetries': 1, 'function': () => 1, 'beforeRetry': () => Promise.resolve(1) });
    // @ts-expect-error Composite delay options require a maximum delay.
    Lib.compositeRetryDelayGenerator({ 'delayGenerator': Lib.fullJitter, 'jitter': Lib.equalJitter });
}
