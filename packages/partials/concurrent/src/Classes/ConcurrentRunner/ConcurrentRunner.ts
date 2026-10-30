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

import type { IFunction, IMaybeVoid } from '@litert/utils-ts-types';
import * as eAsync from '@litert/utils-async';
import * as E from './Errors.js';
import type * as tL from './Typings.js';
import * as Utils from './_internal/Utils.js';

/**
 * Run promise-returning tasks with an adjustable concurrency limit and FIFO admission.
 *
 * Tasks run continuously rather than in batches. Think of the concurrency limit
 * as a number of independent logical workers: each runs one asynchronous task
 * at a time and takes the next waiting task when its current task completes or
 * fails, without waiting for other running tasks. The concurrency limit must
 * still allow the next task to start.
 *
 * Logical workers describe scheduling; this class does not create threads or
 * execute JavaScript callbacks in parallel. Task callbacks run on the calling
 * thread, while their asynchronous operations can overlap. A task's returned
 * promise must cover all work to be managed by the runner.
 *
 * Waiting tasks can time out or be aborted. Once a task starts, it owns its
 * cancellation through the context signal; it counts toward the concurrency
 * limit until its promise settles, even if the signal is aborted.
 *
 * @example
 * ```ts
 * const runner = new ConcurrentRunner({ 'concurrency': 2 });
 * const results = await Promise.all(urls.map((url) => runner.run(async (ctx) => {
 *     return fetch(url, { 'signal': ctx.signal });
 * })));
 * ```
 */
export class ConcurrentRunner {

    /* eslint-disable @typescript-eslint/naming-convention */

    /**
     * Reject a task immediately when the runner is at full capacity.
     * Assign to defaultWaitTimeoutMs or a run call's waitTimeoutMs option.
     * The rejected promise carries E_CONCURRENCY_LIMITED.
     * Its value is Number.NaN; use Number.isNaN to recognize this setting.
     */
    public static readonly REJECT_ON_FULL = Number.NaN;

    /**
     * Wait indefinitely to start a task, unless the signal is aborted.
     * Assign to defaultWaitTimeoutMs or a run call's waitTimeoutMs option.
     * Its value is Infinity, which is also the default queue wait.
     * Unlimited waiting time still respects the waitQueueDepth queue capacity.
     */
    public static readonly NO_WAIT_TIMEOUT = Infinity;

    /**
     * Allow any number of tasks to wait in the queue.
     * Assign to the waitQueueDepth constructor option or property. Its value is Infinity.
     */
    public static readonly UNLIMITED_QUEUE_DEPTH = Infinity;

    /* eslint-enable @typescript-eslint/naming-convention */

    private _concurrency: number;

    private _waitQueueDepth: number;

    private _defaultWaitTimeoutMs: number;

    /**
     * The pending tasks.
     *
     * > Use `Set` to quickly remove specific waiters instead of indexOf+splice。
     */
    private readonly _waiters = new Set<IFunction<[], void>>();

    // Includes slots reserved for waiters whose continuations have not resumed.
    private _occupiedSlots = 0;

    private _runningTasks = 0;

    /**
     * Create a runner with a positive safe-integer concurrency limit.
     *
     * @param options The concurrency limit, optional queue capacity and default wait.
     * @throws {E_INVALID_CONCURRENT_RUNNER_OPTIONS} If the options or their values are invalid.
     */
    public constructor(options: tL.IConcurrentRunnerOptions) {

        Utils.validateRunnerOptions(options);
        this._concurrency = options.concurrency;
        this._waitQueueDepth = options.waitQueueDepth ?? ConcurrentRunner.UNLIMITED_QUEUE_DEPTH;
        this._defaultWaitTimeoutMs = options.defaultWaitTimeoutMs ?? ConcurrentRunner.NO_WAIT_TIMEOUT;
    }

    /**
     * The current concurrency limit.
     *
     * When full, the runner uses defaultWaitTimeoutMs or run's waitTimeoutMs.
     */
    public get concurrency(): number {

        return this._concurrency;
    }

    /**
     * Change the concurrency limit. Increasing it lets more waiting tasks
     * start in FIFO order. Lowering it preserves running tasks and tasks
     * already selected to run next; their number may exceed the new limit.
     *
     * Configure waiting separately with defaultWaitTimeoutMs or run's
     * waitTimeoutMs option.
     *
     * @param concurrency A positive safe integer.
     * @throws {E_INVALID_CONCURRENT_RUNNER_OPTIONS} If the value is invalid. The limit is unchanged.
     */
    public set concurrency(concurrency: number) {

        Utils.validateConcurrency(concurrency);
        this._concurrency = concurrency;
        this._startWaitingTasks();
    }

    /**
     * The maximum number of tasks allowed to queue when concurrency is full.
     * ConcurrentRunner.UNLIMITED_QUEUE_DEPTH (Infinity, the default) allows unlimited queuing;
     * zero rejects any new task that would need to wait. Running tasks and
     * tasks already selected to run next are excluded from the waiting count.
     */
    public get waitQueueDepth(): number {

        return this._waitQueueDepth;
    }

    /**
     * Change the capacity for future queue admissions without removing or
     * reordering existing waiters. Their number may exceed a newly lowered cap.
     *
     * Assign ConcurrentRunner.UNLIMITED_QUEUE_DEPTH (Infinity) for unlimited queuing, zero to
     * disallow queuing, or a positive safe integer for a bounded queue. A new
     * task that would exceed the cap rejects with E_CONCURRENCY_LIMITED.
     *
     * @param waitQueueDepth ConcurrentRunner.UNLIMITED_QUEUE_DEPTH or a nonnegative safe integer.
     * @throws {E_INVALID_CONCURRENT_RUNNER_OPTIONS} If invalid. The cap is unchanged.
     */
    public set waitQueueDepth(waitQueueDepth: number) {

        Utils.validateWaitQueueDepth(waitQueueDepth);
        this._waitQueueDepth = waitQueueDepth;
    }

    /**
     * The default queue wait used by subsequent run calls.
     *
     * ConcurrentRunner.REJECT_ON_FULL rejects immediately with E_CONCURRENCY_LIMITED
     * when full. ConcurrentRunner.NO_WAIT_TIMEOUT (Infinity, the default) waits indefinitely
     * to start a task. Positive integers through 0x7FFFFFFF limit queue waiting in
     * milliseconds. A run call's waitTimeoutMs option can override this value.
     * Unlimited waiting time still respects the waitQueueDepth queue capacity.
     */
    public get defaultWaitTimeoutMs(): number {

        return this._defaultWaitTimeoutMs;
    }

    /**
     * Change the default queue wait for subsequent run calls.
     * Tasks already queued keep their original timeout settings.
     *
     * Assign ConcurrentRunner.REJECT_ON_FULL to reject immediately with
     * E_CONCURRENCY_LIMITED when full, or ConcurrentRunner.NO_WAIT_TIMEOUT (Infinity) to
     * wait indefinitely. An abort signal can still cancel an unlimited wait.
     * This setting does not limit task execution time.
     * ConcurrentRunner.NO_WAIT_TIMEOUT does not bypass the waitQueueDepth queue capacity.
     *
     * @param waitTimeoutMs ConcurrentRunner.REJECT_ON_FULL, ConcurrentRunner.NO_WAIT_TIMEOUT,
     * or a positive integer through 0x7FFFFFFF, in milliseconds.
     * @throws {E_INVALID_CONCURRENT_RUNNER_OPTIONS} If the value is invalid. The default is unchanged.
     *
     * @example
     * ```ts
     * runner.defaultWaitTimeoutMs = ConcurrentRunner.REJECT_ON_FULL;
     * runner.defaultWaitTimeoutMs = ConcurrentRunner.NO_WAIT_TIMEOUT;
     * ```
     */
    public set defaultWaitTimeoutMs(waitTimeoutMs: number) {

        Utils.validateWaitTimeout('defaultWaitTimeoutMs', waitTimeoutMs);
        this._defaultWaitTimeoutMs = waitTimeoutMs;
    }

    /**
     * The number of tasks executing, including tasks handling cancellation.
     * Queued tasks and tasks selected to run whose callbacks have not started are excluded.
     */
    public get runningTasks(): number {

        return this._runningTasks;
    }

    /**
     * The number of tasks waiting in the queue to start.
     */
    public get pendingTasks(): number {

        return this._waiters.size;
    }

    /**
     * Run a task immediately if below the concurrency limit, otherwise wait in FIFO order.
     *
     * Task errors propagate unchanged. After starting, cancellation belongs to
     * the task: aborting alone does not settle this promise. The task counts
     * toward the concurrency limit until it actually finishes.
     *
     * @param task A function returning the promise for all work it starts.
     * @param options Override the queue wait or provide a cancellation signal.
     * Set waitTimeoutMs to ConcurrentRunner.REJECT_ON_FULL to reject when full, or
     * ConcurrentRunner.NO_WAIT_TIMEOUT (Infinity) to wait indefinitely to start.
     * @returns The task's result after its actual completion.
     * @throws {E_INVALID_CONCURRENT_RUNNER_INPUT} If task is not a function.
     * @throws {E_INVALID_CONCURRENT_RUNNER_OPTIONS} If an option is invalid.
     * @throws {E_CONCURRENCY_LIMITED} If full and waiting is disabled or the
     * number of waiting tasks has reached waitQueueDepth.
     * @throws {E_TIMEOUT} If the task times out while waiting to start.
     * @throws {E_ABORTED} If the signal is aborted before the task starts.
     */
    public async run<TResult>(
        task: tL.IConcurrentTask<TResult>,
        options: tL.IConcurrentRunOptions = {}
    ): Promise<TResult> {

        Utils.validateTask(task);
        Utils.validateRunOptions(options);
        const waitTimeoutMs = options.waitTimeoutMs ?? this._defaultWaitTimeoutMs;
        const signal = options.signal;

        if (signal?.aborted) {

            throw new eAsync.E_ABORTED({ 'operation': 'ConcurrentRunner.run' }, signal.reason);
        }

        if (this._occupiedSlots < this._concurrency) {

            this._occupiedSlots++;
        }
        else {

            if (Number.isNaN(waitTimeoutMs)) {

                throw new E.E_CONCURRENCY_LIMITED({ 'concurrency': this._concurrency });
            }

            if (
                this._waitQueueDepth !== ConcurrentRunner.UNLIMITED_QUEUE_DEPTH &&
                this._waiters.size >= this._waitQueueDepth
            ) {

                throw new E.E_CONCURRENCY_LIMITED({
                    'concurrency': this._concurrency,
                    'waitQueueDepth': this._waitQueueDepth,
                    'pendingTasks': this._waiters.size,
                });
            }

            await this._wait(waitTimeoutMs, signal);
        }

        return this._execute(task, signal);
    }

    /**
     * @internal
     */
    private async _execute<TResult>(
        task: tL.IConcurrentTask<TResult>,
        signal?: AbortSignal
    ): Promise<TResult> {

        this._runningTasks++;

        try {

            // A queued slot can be granted before its continuation resumes.
            if (signal?.aborted) {

                throw new eAsync.E_ABORTED({ 'operation': 'ConcurrentRunner.run' }, signal.reason);
            }

            return await task({ 'signal': signal });
        }
        finally {

            this._runningTasks--;
            this._occupiedSlots--;
            this._startWaitingTasks();
        }
    }

    /**
     * @internal
     */
    private _startWaitingTasks(): void {

        for (const start of this._waiters) {

            if (this._occupiedSlots >= this._concurrency) {

                break;
            }

            start();
        }
    }

    /**
     * @internal
     */
    private _wait(waitTimeoutMs: number, signal?: AbortSignal): Promise<void> {

        return new Promise<void>((resolve, reject) => {

            let timer: IMaybeVoid<ReturnType<typeof setTimeout>>;
            const waiters = this._waiters;
            const cleanup = (): void => {

                clearTimeout(timer ?? undefined);
                signal?.removeEventListener('abort', onAbort);
            };
            const start = (): void => {

                if (!waiters.delete(start)) {

                    return;
                }

                cleanup();
                this._occupiedSlots++;
                resolve();
            };
            function onAbort(): void {

                if (!waiters.delete(start)) {

                    return;
                }

                cleanup();
                reject(new eAsync.E_ABORTED({ 'operation': 'ConcurrentRunner.run' }, signal?.reason));
            }

            waiters.add(start);

            if (waitTimeoutMs !== ConcurrentRunner.NO_WAIT_TIMEOUT) {

                timer = setTimeout(() => {

                    if (!waiters.delete(start)) {

                        return;
                    }

                    cleanup();
                    reject(new eAsync.E_TIMEOUT({
                        'operation': 'ConcurrentRunner.run',
                        'concurrency': this._concurrency,
                        'waitTimeoutMs': waitTimeoutMs,
                    }));
                }, waitTimeoutMs);
            }

            signal?.addEventListener('abort', onAbort, { 'once': true });

            if (signal?.aborted) {

                onAbort();
            }
        });
    }

}
