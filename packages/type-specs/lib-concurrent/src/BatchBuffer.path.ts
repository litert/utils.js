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

import * as Lib from '@litert/concurrent/class/BatchBuffer';
import { expectExactType } from '@litert/utils-test/functions/ExpectExactType';

interface IExpectedOptions<T> {
    maxSize: number;
    callback: (items: T[]) => void;
    delayMs: number;
    maxDelayMs?: number;
}

/**
 * Batch options preserve item arrays and optional maximum delay; inferred buffers accept one item or an array.
 * Wrong item types and missing required options must be rejected.
 * @covers @litert/concurrent/class/BatchBuffer#BatchBuffer
 * @covers @litert/concurrent/class/BatchBuffer#IBatchBufferOptions
 */
export function caseBatchBuffer(): void {

    expectExactType<IExpectedOptions<string>, Lib.IBatchBufferOptions<string>>();
    const options: Lib.IBatchBufferOptions<string> = {
        'maxSize': 10,
        'delayMs': 20,
        'maxDelayMs': 100,
        'callback': items => {

            expectExactType<string[], typeof items>();
        },
    };
    const buffer = new Lib.BatchBuffer(options);
    const single = buffer.push('order');
    const batch = buffer.push(['order-1', 'order-2']);
    expectExactType<void, typeof single>();
    expectExactType<void, typeof batch>();
    // @ts-expect-error A string buffer rejects numeric items.
    buffer.push(1);
    // @ts-expect-error A string buffer rejects mixed arrays.
    buffer.push(['order', 1]);
    // @ts-expect-error Batch options require both size and timing configuration.
    new Lib.BatchBuffer({ 'callback': (items: string[]): void => void items });
}
