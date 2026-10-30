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

import * as E from '../Errors.js';
import type * as tL from '../Typings.js';
import { ConcurrentRunner } from '../ConcurrentRunner.js';

/**
 * @internal
 */
export function validateRunnerOptions(options: tL.IConcurrentRunnerOptions): void {

    if (!options || typeof options !== 'object') {

        throw new E.E_INVALID_CONCURRENT_RUNNER_OPTIONS({ 'argument': 'options', 'expected': 'runner options' });
    }

    validateConcurrency(options.concurrency);

    if (options.waitQueueDepth !== undefined) {

        validateWaitQueueDepth(options.waitQueueDepth);
    }

    if (options.defaultWaitTimeoutMs !== undefined) {

        validateWaitTimeout('defaultWaitTimeoutMs', options.defaultWaitTimeoutMs);
    }
}

/**
 * @internal
 */
export function validateRunOptions(options: tL.IConcurrentRunOptions): void {

    if (!options || typeof options !== 'object') {

        throw new E.E_INVALID_CONCURRENT_RUNNER_OPTIONS({ 'argument': 'options', 'expected': 'run options' });
    }

    if (options.waitTimeoutMs !== undefined) {

        validateWaitTimeout('waitTimeoutMs', options.waitTimeoutMs);
    }

    validateSignal(options.signal);
}

/**
 * @internal
 */
export function validateTask<TResult>(task: tL.IConcurrentTask<TResult>): void {

    if (typeof task !== 'function') {

        throw new E.E_INVALID_CONCURRENT_RUNNER_INPUT({ 'argument': 'task', 'expected': 'promise-returning function' });
    }
}

/**
 * @internal
 */
export function validateWaitTimeout(argument: string, waitTimeoutMs: number): void {

    if (Number.isNaN(waitTimeoutMs) || waitTimeoutMs === ConcurrentRunner.NO_WAIT_TIMEOUT) {

        return;
    }

    if (
        typeof waitTimeoutMs !== 'number' ||
        !Number.isInteger(waitTimeoutMs) ||
        waitTimeoutMs <= 0 ||
        waitTimeoutMs > 0x7FFFFFFF
    ) {

        throw new E.E_INVALID_CONCURRENT_RUNNER_OPTIONS({
            'argument': argument,
            'expected': 'REJECT_ON_FULL, NO_WAIT_TIMEOUT or an integer from 1 through 0x7FFFFFFF',
        });
    }
}

/**
 * @internal
 */
export function validateConcurrency(concurrency: number): void {

    if (!Number.isSafeInteger(concurrency) || concurrency <= 0) {

        throw new E.E_INVALID_CONCURRENT_RUNNER_OPTIONS({ 'argument': 'concurrency', 'expected': 'positive safe integer' });
    }
}

/**
 * @internal
 */
export function validateWaitQueueDepth(waitQueueDepth: number): void {

    if (waitQueueDepth === ConcurrentRunner.UNLIMITED_QUEUE_DEPTH) {

        return;
    }

    if (!Number.isSafeInteger(waitQueueDepth) || waitQueueDepth < 0) {

        throw new E.E_INVALID_CONCURRENT_RUNNER_OPTIONS({
            'argument': 'waitQueueDepth',
            'expected': 'ConcurrentRunner.UNLIMITED_QUEUE_DEPTH or a nonnegative safe integer',
        });
    }
}

/**
 * @internal
 */
export function validateSignal(signal?: AbortSignal): void {

    if (signal === undefined) {

        return;
    }

    if (
        !signal ||
        typeof signal !== 'object' ||
        typeof signal.aborted !== 'boolean' ||
        typeof signal.addEventListener !== 'function' ||
        typeof signal.removeEventListener !== 'function'
    ) {

        throw new E.E_INVALID_CONCURRENT_RUNNER_OPTIONS({ 'argument': 'signal', 'expected': 'AbortSignal' });
    }
}
