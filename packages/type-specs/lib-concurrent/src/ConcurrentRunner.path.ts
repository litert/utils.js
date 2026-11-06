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

import * as Lib from '@litert/concurrent/class/ConcurrentRunner';
import { expectExactType } from '@litert/utils-test/functions/ExpectExactType';
import { expectType } from '@litert/utils-test/functions/ExpectType';

interface IExpectedOptions {
    concurrency: number;
    waitQueueDepth?: number;
    defaultWaitTimeoutMs?: number;
}

interface IExpectedRunOptions {
    waitTimeoutMs?: number;
    signal?: AbortSignal;
}

interface IExpectedTaskContext {
    readonly signal?: AbortSignal;
}

type IExpectedTask = (context: IExpectedTaskContext) => Promise<string>;

/**
 * Runner options and task contexts retain optional cancellation and numeric waiting settings; tasks are asynchronous.
 * @covers @litert/concurrent/class/ConcurrentRunner#IConcurrentRunnerOptions
 * @covers @litert/concurrent/class/ConcurrentRunner#IConcurrentRunOptions
 * @covers @litert/concurrent/class/ConcurrentRunner#IConcurrentRunnerTaskContext
 * @covers @litert/concurrent/class/ConcurrentRunner#IConcurrentTask
 */
export function caseConcurrentRunnerTypes(): void {

    expectExactType<IExpectedOptions, Lib.IConcurrentRunnerOptions>();
    expectExactType<IExpectedRunOptions, Lib.IConcurrentRunOptions>();
    expectExactType<IExpectedTaskContext, Lib.IConcurrentRunnerTaskContext>();
    expectExactType<IExpectedTask, Lib.IConcurrentTask<string>>();
}

/**
 * Runner configuration is numeric and writable, activity counters and numeric static sentinels are readonly.
 * Tasks infer promised results and cancellation contexts; synchronous tasks and incompatible settings are rejected.
 * @covers @litert/concurrent/class/ConcurrentRunner#ConcurrentRunner
 */
export function caseConcurrentRunner(): void {

    const runner = new Lib.ConcurrentRunner({
        'concurrency': 2,
        'waitQueueDepth': Lib.ConcurrentRunner.UNLIMITED_QUEUE_DEPTH,
        'defaultWaitTimeoutMs': Lib.ConcurrentRunner.NO_WAIT_TIMEOUT,
    });
    const result = runner.run(async context => {

        expectExactType<AbortSignal | undefined, typeof context.signal>();
        return 'ok';
    }, { 'signal': new AbortController().signal, 'waitTimeoutMs': 100 });
    const explicit = runner.run<number>(async (): Promise<number> => 1);
    expectExactType<Promise<string>, typeof result>();
    expectExactType<Promise<number>, typeof explicit>();
    expectExactType<number, typeof runner.concurrency>();
    expectExactType<number, typeof runner.waitQueueDepth>();
    expectExactType<number, typeof runner.defaultWaitTimeoutMs>();
    expectExactType<number, typeof runner.runningTasks>();
    expectExactType<number, typeof runner.pendingTasks>();
    expectExactType<number, typeof Lib.ConcurrentRunner.REJECT_ON_FULL>();
    expectExactType<number, typeof Lib.ConcurrentRunner.NO_WAIT_TIMEOUT>();
    expectExactType<number, typeof Lib.ConcurrentRunner.UNLIMITED_QUEUE_DEPTH>();
    runner.concurrency = 3;
    runner.waitQueueDepth = Lib.ConcurrentRunner.REJECT_ON_FULL;
    runner.defaultWaitTimeoutMs = 100;
    // @ts-expect-error Concurrency is required.
    new Lib.ConcurrentRunner({});
    // @ts-expect-error Tasks must return Promises.
    runner.run((): number => 1);
    // @ts-expect-error Explicit result parameters constrain task results.
    runner.run<number>(async (): Promise<string> => 'wrong');
    // @ts-expect-error Activity counters are readonly.
    runner.runningTasks = 1;
    // @ts-expect-error Pending counters are readonly.
    runner.pendingTasks = 1;
    // @ts-expect-error Static sentinels are readonly.
    Lib.ConcurrentRunner.REJECT_ON_FULL = 0;
    // @ts-expect-error Signals must be AbortSignal instances.
    runner.run(async (): Promise<void> => {}, { 'signal': true });
    // @ts-expect-error Configuration setters remain numeric.
    runner.concurrency = '2';
}

/**
 * Runner errors require a context dictionary, accept arbitrary origins and retain readonly context/origin plus Error fields.
 * Missing contexts and writes to readonly fields must fail compilation.
 * @covers @litert/concurrent/class/ConcurrentRunner#E_CONCURRENCY_LIMITED
 * @covers @litert/concurrent/class/ConcurrentRunner#E_INVALID_CONCURRENT_RUNNER_INPUT
 * @covers @litert/concurrent/class/ConcurrentRunner#E_INVALID_CONCURRENT_RUNNER_OPTIONS
 */
export function caseConcurrentRunnerErrors(): void {

    const limited = new Lib.E_CONCURRENCY_LIMITED({ 'concurrency': 2 }, new Error('cause'));
    const invalidInput = new Lib.E_INVALID_CONCURRENT_RUNNER_INPUT({ 'task': null });
    const invalidOptions = new Lib.E_INVALID_CONCURRENT_RUNNER_OPTIONS({ 'concurrency': '2' });
    expectType<Error>(limited);
    expectType<Error>(invalidInput);
    expectType<Error>(invalidOptions);
    expectExactType<unknown, typeof limited.origin>();
    expectExactType<string, typeof limited.name>();
    expectExactType<string, typeof limited.message>();
    // @ts-expect-error A context is required for concurrency errors.
    new Lib.E_CONCURRENCY_LIMITED();
    // @ts-expect-error A context is required for invalid-input errors.
    new Lib.E_INVALID_CONCURRENT_RUNNER_INPUT();
    // @ts-expect-error A context is required for invalid-options errors.
    new Lib.E_INVALID_CONCURRENT_RUNNER_OPTIONS();
    // @ts-expect-error Error contexts are readonly.
    limited.context = {};
    // @ts-expect-error Error origins are readonly.
    limited.origin = null;
}
