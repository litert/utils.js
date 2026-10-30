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

/**
 * Configuration for a ConcurrentRunner instance.
 */
export interface IConcurrentRunnerOptions {

    /**
     * The maximum number of running tasks. Must be a positive safe integer.
     *
     * When the runner is at full capacity, defaultWaitTimeoutMs controls waiting time.
     * Override the waiting policy for one task with run's waitTimeoutMs option.
     */
    concurrency: number;

    /**
     * The maximum number of tasks that may queue when the runner is at full capacity.
     * Running tasks and tasks already selected to run next are excluded.
     *
     * Set waitQueueDepth to ConcurrentRunner.UNLIMITED_QUEUE_DEPTH (Infinity)
     * for unlimited queuing, zero to disallow queuing, or a positive safe
     * integer for a bounded queue.
     * A new task that would exceed the cap rejects with E_CONCURRENCY_LIMITED,
     * even when its waitTimeoutMs is ConcurrentRunner.NO_WAIT_TIMEOUT.
     *
     * @default ConcurrentRunner.UNLIMITED_QUEUE_DEPTH
     */
    waitQueueDepth?: number;

    /**
     * How long a task may wait to start when the runner is at full capacity.
     *
     * Set defaultWaitTimeoutMs to ConcurrentRunner.REJECT_ON_FULL (NaN) to reject immediately
     * with E_CONCURRENCY_LIMITED when full, or ConcurrentRunner.NO_WAIT_TIMEOUT (Infinity)
     * to wait indefinitely. A positive integer through 0x7FFFFFFF limits the
     * queue wait in milliseconds. This does not limit task execution time.
     * An abort signal can still cancel an unlimited wait.
     * ConcurrentRunner.NO_WAIT_TIMEOUT does not bypass the waitQueueDepth queue capacity.
     *
     * @default ConcurrentRunner.NO_WAIT_TIMEOUT
     */
    defaultWaitTimeoutMs?: number;
}

/**
 * Admission and cancellation options for one task.
 */
export interface IConcurrentRunOptions {

    /**
     * Override defaultWaitTimeoutMs for this task; omission inherits its value.
     *
     * Set waitTimeoutMs to ConcurrentRunner.REJECT_ON_FULL (NaN) to reject immediately with
     * E_CONCURRENCY_LIMITED when full, or ConcurrentRunner.NO_WAIT_TIMEOUT (Infinity) to
     * wait indefinitely. A positive integer through 0x7FFFFFFF limits the queue
     * wait in milliseconds. This does not limit task execution time.
     * The signal can still cancel an unlimited wait.
     * ConcurrentRunner.NO_WAIT_TIMEOUT does not bypass the runner's waitQueueDepth cap.
     */
    waitTimeoutMs?: number;

    /**
     * Cancel admission before the task starts. Once running, the task must
     * cooperate with this signal to stop its work.
     */
    signal?: AbortSignal;
}

/**
 * The execution context passed to a ConcurrentRunner task.
 */
export interface IConcurrentRunnerTaskContext {

    /**
     * The caller's original signal, or undefined when none was provided.
     * The task is responsible for responding to cancellation after starting.
     */
    readonly signal?: AbortSignal;
}

/**
 * A promise-returning task whose result is forwarded by ConcurrentRunner.run.
 */
export type IConcurrentTask<TResult> = (ctx: IConcurrentRunnerTaskContext) => Promise<TResult>;
