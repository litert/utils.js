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

import * as Lib from '@litert/utils-async/functions/WithAbortSignal';
import { expectExactType } from '@litert/utils-test/functions/ExpectExactType';

/**
 * Task result flows into Promise and collection callback through the abort wrapper.
 *
 * @covers @litert/utils-async/functions/WithAbortSignal#withAbortSignal
 * @covers @litert/utils-async/functions/WithAbortSignal#IWithAbortSignalOptions
 */
export function caseWithAbortSignal(): void {

    const options: Lib.IWithAbortSignalOptions<number> = {
        collectResult(error, result): void {
            expectExactType<unknown, typeof error>();
            expectExactType<number | undefined, typeof result>();
        },
    };
    const promise = Lib.withAbortSignal(new AbortController().signal, Promise.resolve(42), options);
    const factory = Lib.withAbortSignal(new AbortController().signal, async () => 'ready');
    expectExactType<Promise<number>, typeof promise>();
    expectExactType<Promise<string>, typeof factory>();
    // @ts-expect-error Tasks must be promises or promise-returning factories.
    Lib.withAbortSignal(new AbortController().signal, 42);
}

interface ICollectorOptions<T> {

    collectResult?: (error: unknown, result?: T) => void;
}

/**
 * Retain optional result collectors and reject invalid control inputs and result callbacks.
 *
 * @covers @litert/utils-async/functions/WithAbortSignal#withAbortSignal
 * @covers @litert/utils-async/functions/WithAbortSignal#IWithAbortSignalOptions
 */
export function caseWrapperOptions(): void {

    expectExactType<ICollectorOptions<number>, Lib.IWithAbortSignalOptions<number>>();
    const explicit = Lib.withAbortSignal<number>(new AbortController().signal, Promise.resolve(1), {});
    expectExactType<Promise<number>, typeof explicit>();
    // @ts-expect-error The control argument must match the timeout or signal contract.
    Lib.withAbortSignal({}, Promise.resolve(1));
    // @ts-expect-error Result collectors must accept the selected result type.
    Lib.withAbortSignal<number>(new AbortController().signal, Promise.resolve(1), { 'collectResult': (_error: unknown, result?: string) => { void result; } });
    // @ts-expect-error Synchronous factories are not asynchronous tasks.
    Lib.withAbortSignal(new AbortController().signal, () => 1);
}
