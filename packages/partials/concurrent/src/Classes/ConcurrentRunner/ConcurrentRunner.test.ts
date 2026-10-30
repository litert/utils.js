/* eslint-disable */
import * as NodeTest from 'node:test';
import * as NodeAssert from 'node:assert/strict';
import { getEventListeners } from 'node:events';
import { E_ABORTED, E_TIMEOUT } from '@litert/utils-async';
import { ConcurrentRunner } from './ConcurrentRunner.js';
import * as E from './Errors.js';
import type { IConcurrentTask, IConcurrentRunnerTaskContext } from './Typings.js';

interface IGate<T> {
    promise: Promise<T>;
    resolve: (value: T) => void;
    reject: (reason: unknown) => void;
}

function gate<T>(): IGate<T> {

    let resolve!: (value: T) => void;
    let reject!: (reason: unknown) => void;
    const promise = new Promise<T>((res, rej) => {

        resolve = res;
        reject = rej;
    });
    return { promise, resolve, reject };
}

NodeTest.describe('Module Concurrent - Class ConcurrentRunner', () => {

    NodeTest.it('B-M-00001: starts immediately and limits active tasks in FIFO order', async () => {

        const runner = new ConcurrentRunner({ concurrency: 2 });
        const gates = [gate<number>(), gate<number>(), gate<number>(), gate<number>()];
        const starts: number[] = [];
        let active = 0;
        let peak = 0;
        const results = gates.map((g, i) => runner.run(async () => {

            starts.push(i);
            active++;
            peak = Math.max(peak, active);
            try {

                return await g.promise;
            }
            finally {

                active--;
            }
        }));
        NodeAssert.deepEqual(starts, [0, 1]);
        gates[1].resolve(11);
        await results[1];
        await Promise.resolve();
        NodeAssert.deepEqual(starts, [0, 1, 2]);
        gates[0].resolve(10);
        await results[0];
        await Promise.resolve();
        NodeAssert.deepEqual(starts, [0, 1, 2, 3]);
        gates[2].resolve(12);
        gates[3].resolve(13);
        NodeAssert.deepEqual(await Promise.all(results), [10, 11, 12, 13]);
        NodeAssert.equal(peak, 2);
    });

    NodeTest.it('B-M-00002: preserves generic results and the optional signal identity', async () => {

        const runner = new ConcurrentRunner({ concurrency: 1 });
        const controller = new AbortController();
        const task: IConcurrentTask<string> = async (ctx: IConcurrentRunnerTaskContext) => {

            NodeAssert.equal(ctx.signal, controller.signal);
            return 'done';
        };
        const result: Promise<string> = runner.run(task, { signal: controller.signal });
        NodeAssert.equal(await result, 'done');
        await runner.run(async (ctx) => {

            NodeAssert.equal(ctx.signal, undefined);
        });
        if (false) {

            // @ts-expect-error Synchronous tasks are not part of the API.
            runner.run(() => 1);
        }
    });

    NodeTest.it('B-M-00003: unlimited default waiting remains queued until a slot opens', async (ctx) => {

        ctx.mock.timers.enable({ apis: ['setTimeout'] });
        NodeAssert.equal(ConcurrentRunner.NO_WAIT_TIMEOUT, Infinity);
        const runner = new ConcurrentRunner({
            concurrency: 1,
            defaultWaitTimeoutMs: ConcurrentRunner.NO_WAIT_TIMEOUT,
        });
        const first = gate<void>();
        let secondStarted = false;
        const a = runner.run(() => first.promise);
        const b = runner.run(async () => {

            secondStarted = true;
            return 2;
        }, { waitTimeoutMs: ConcurrentRunner.NO_WAIT_TIMEOUT });
        ctx.mock.timers.tick(0x7FFFFFFF);
        await Promise.resolve();
        NodeAssert.equal(secondStarted, false);
        first.resolve();
        await a;
        NodeAssert.equal(await b, 2);
    });

    NodeTest.it('B-F-00001: rejects invalid configuration and per-call arguments', async () => {

        for (const concurrency of [0, -1, 1.5, Infinity, NaN, Number.MAX_SAFE_INTEGER + 1]) {

            NodeAssert.throws(() => new ConcurrentRunner({ concurrency }), E.E_INVALID_CONCURRENT_RUNNER_OPTIONS);
        }
        for (const timeout of [0, -1, 1.5, 0x80000000, true, false, null, Symbol()]) {

            NodeAssert.throws(() => new ConcurrentRunner({ concurrency: 1, defaultWaitTimeoutMs: timeout as number }), E.E_INVALID_CONCURRENT_RUNNER_OPTIONS);
        }
        const runner = new ConcurrentRunner({ concurrency: 1 });
        await NodeAssert.rejects(runner.run(async () => 1, { waitTimeoutMs: 0 }), E.E_INVALID_CONCURRENT_RUNNER_OPTIONS);
        await NodeAssert.rejects(runner.run(async () => 1, { waitTimeoutMs: -1 }), E.E_INVALID_CONCURRENT_RUNNER_OPTIONS);
        await NodeAssert.rejects(runner.run(async () => 1, { waitTimeoutMs: false as never }), E.E_INVALID_CONCURRENT_RUNNER_OPTIONS);
        await NodeAssert.rejects(runner.run(async () => 1, { waitTimeoutMs: Symbol() as never }), E.E_INVALID_CONCURRENT_RUNNER_OPTIONS);
        await NodeAssert.rejects(runner.run(null as unknown as IConcurrentTask<number>), (error: unknown) => {

            NodeAssert.ok(error instanceof E.E_INVALID_CONCURRENT_RUNNER_INPUT);
            NodeAssert.equal(error.name, 'invalid_concurrent_runner_input');
            NodeAssert.equal(error.message, 'The concurrent runner input must be a function.');
            NodeAssert.equal(error.context.argument, 'task');
            NodeAssert.equal(error.origin, null);
            return true;
        });
        await NodeAssert.rejects(runner.run(async () => 1, { signal: {} as AbortSignal }), E.E_INVALID_CONCURRENT_RUNNER_OPTIONS);
        NodeAssert.equal(await runner.run(async () => 4, { waitTimeoutMs: 0x7FFFFFFF }), 4);
    });

    NodeTest.it('B-F-00002: ConcurrentRunner.REJECT_ON_FULL rejects only when full and per-call overrides the default', async () => {

        NodeAssert.ok(Number.isNaN(ConcurrentRunner.REJECT_ON_FULL));
        const runner = new ConcurrentRunner({ concurrency: 1, defaultWaitTimeoutMs: ConcurrentRunner.REJECT_ON_FULL });
        const first = gate<void>();
        const a = runner.run(() => first.promise, { waitTimeoutMs: ConcurrentRunner.REJECT_ON_FULL });
        await NodeAssert.rejects(runner.run(async () => 1), E.E_CONCURRENCY_LIMITED);
        await NodeAssert.rejects(runner.run(async () => 1, { waitTimeoutMs: undefined }), E.E_CONCURRENCY_LIMITED);
        const b = runner.run(async () => 2, { waitTimeoutMs: ConcurrentRunner.NO_WAIT_TIMEOUT });
        first.resolve();
        await a;
        NodeAssert.equal(await b, 2);
    });

    NodeTest.it('B-F-00003: timeout removes the waiting task and leaves following tasks runnable', async (ctx) => {

        ctx.mock.timers.enable({ apis: ['setTimeout'] });
        const runner = new ConcurrentRunner({ concurrency: 1, defaultWaitTimeoutMs: 5 });
        const first = gate<void>();
        const a = runner.run(() => first.promise);
        let timedOutStarted = false;
        const b = runner.run(async () => {

            timedOutStarted = true;
        });
        const rejection = NodeAssert.rejects(b, E_TIMEOUT);
        const c = runner.run(async () => 3, { waitTimeoutMs: ConcurrentRunner.NO_WAIT_TIMEOUT });
        NodeAssert.equal(runner.pendingTasks, 2);
        ctx.mock.timers.tick(5);
        await rejection;
        NodeAssert.equal(runner.pendingTasks, 1);
        first.resolve();
        await a;
        NodeAssert.equal(await c, 3);
        NodeAssert.equal(runner.pendingTasks, 0);
        NodeAssert.equal(timedOutStarted, false);
    });

    NodeTest.it('B-F-00004: abort before start removes the waiter and preserves the reason', async () => {

        const runner = new ConcurrentRunner({ concurrency: 1 });
        const first = gate<void>();
        const a = runner.run(() => first.promise);
        const controller = new AbortController();
        const reason = new Error('stop');
        let called = false;
        const b = runner.run(async () => {

            called = true;
        }, { signal: controller.signal });
        const rejection = NodeAssert.rejects(b, (error: unknown) => {

            NodeAssert.ok(error instanceof E_ABORTED);
            NodeAssert.equal(error.origin, reason);
            return true;
        });
        NodeAssert.equal(runner.pendingTasks, 1);
        controller.abort(reason);
        await rejection;
        NodeAssert.equal(runner.pendingTasks, 0);
        await NodeAssert.rejects(runner.run(async () => {

            called = true;
        }, { signal: controller.signal }), E_ABORTED);
        first.resolve();
        await a;
        NodeAssert.equal(await runner.run(async () => 3), 3);
        NodeAssert.equal(called, false);
    });

    NodeTest.it('B-M-00004: running abort is cooperative and retains the slot until completion', async () => {

        const runner = new ConcurrentRunner({ concurrency: 1 });
        const controller = new AbortController();
        const first = gate<number>();
        let settled = false;
        let nextStarted = false;
        const a = runner.run(async (ctx) => {

            NodeAssert.equal(ctx.signal, controller.signal);
            return first.promise;
        }, { signal: controller.signal });
        void a.then(() => {

            settled = true;
        });
        const b = runner.run(async () => {

            nextStarted = true;
            return 2;
        });
        controller.abort();
        await Promise.resolve();
        NodeAssert.equal(settled, false);
        NodeAssert.equal(nextStarted, false);
        first.resolve(1);
        NodeAssert.equal(await a, 1);
        NodeAssert.equal(await b, 2);
    });

    NodeTest.it('B-F-00006: propagates the cancellation error chosen by the running task', async () => {

        const runner = new ConcurrentRunner({ concurrency: 1 });
        const controller = new AbortController();
        const taskError = new Error('task cancelled');
        const task = runner.run((ctx) => new Promise<void>((_resolve, reject) => {

            ctx.signal!.addEventListener('abort', () => reject(taskError), { once: true });
        }), { signal: controller.signal });
        const rejected = NodeAssert.rejects(task, (error: unknown) => error === taskError);
        controller.abort();
        await rejected;
        NodeAssert.equal(await runner.run(async () => 7), 7);
    });

    NodeTest.it('B-M-00005: a wait timeout never limits a running task', async (ctx) => {

        ctx.mock.timers.enable({ apis: ['setTimeout'] });
        const runner = new ConcurrentRunner({ concurrency: 1, defaultWaitTimeoutMs: 5 });
        const first = gate<number>();
        let settled = false;
        const task = runner.run(() => first.promise);
        void task.then(() => {

            settled = true;
        });
        ctx.mock.timers.tick(20);
        await Promise.resolve();
        NodeAssert.equal(settled, false);
        first.resolve(8);
        NodeAssert.equal(await task, 8);
    });

    NodeTest.it('B-F-00005: propagates callback failures and releases the slot', async () => {

        const runner = new ConcurrentRunner({ concurrency: 1 });
        const failure = new Error('task failed');
        const blocker = gate<void>();
        const first = runner.run(() => blocker.promise);
        const failing = runner.run((() => {

            throw failure;
        }) as IConcurrentTask<void>);
        const failed = NodeAssert.rejects(failing, (error: unknown) => error === failure);
        const next = runner.run(async () => 3);
        blocker.resolve();
        await first;
        await failed;
        NodeAssert.equal(await next, 3);
        await NodeAssert.rejects(runner.run(async () => {

            throw failure;
        }), (error: unknown) => error === failure);
        NodeAssert.equal(await runner.run(async () => 4), 4);
    });

    NodeTest.it('B-E-00001: abort after slot transfer prevents invocation and passes the slot onward', async () => {

        const runner = new ConcurrentRunner({ concurrency: 1 });
        const first = gate<void>();
        const controller = new AbortController();
        const a = runner.run(() => first.promise);
        let called = false;
        const b = runner.run(async () => {

            called = true;
        }, { signal: controller.signal });
        const rejected = NodeAssert.rejects(b, E_ABORTED);
        const c = runner.run(async () => 3);
        first.resolve();
        queueMicrotask(() => controller.abort());
        await a;
        await rejected;
        NodeAssert.equal(called, false);
        NodeAssert.equal(await c, 3);
    });

    NodeTest.it('B-E-00002: a reentrant submission cannot pass an existing waiter', async () => {

        const runner = new ConcurrentRunner({ concurrency: 1 });
        const first = gate<void>();
        const starts: string[] = [];
        const a = runner.run(() => first.promise);
        const b = runner.run(async () => {

            starts.push('b');
            void runner.run(async () => {

                starts.push('d');
            });
        });
        const c = runner.run(async () => {

            starts.push('c');
        });
        first.resolve();
        await Promise.all([a, b, c]);
        await runner.run(async () => {

            starts.push('end');
        });
        NodeAssert.deepEqual(starts, ['b', 'c', 'd', 'end']);
    });

    NodeTest.it('B-E-00003: validates null options and reports contextual errors', async () => {

        NodeAssert.throws(() => new ConcurrentRunner(null as never), (error: unknown) => {

            NodeAssert.ok(error instanceof E.E_INVALID_CONCURRENT_RUNNER_OPTIONS);
            NodeAssert.equal(error.name, 'invalid_concurrent_runner_options');
            NodeAssert.equal(error.message, 'The concurrent runner options are invalid.');
            NodeAssert.deepEqual(error.context, { argument: 'options', expected: 'runner options' });
            NodeAssert.equal(error.origin, null);
            return true;
        });
        const runner = new ConcurrentRunner({ concurrency: 1 });
        await NodeAssert.rejects(runner.run(async () => 1, null as never), (error: unknown) => {

            NodeAssert.ok(error instanceof E.E_INVALID_CONCURRENT_RUNNER_OPTIONS);
            NodeAssert.equal(error.name, 'invalid_concurrent_runner_options');
            NodeAssert.equal(error.context.argument, 'options');
            NodeAssert.equal(error.origin, null);
            return true;
        });
        const hold = gate<void>();
        const running = runner.run(() => hold.promise);
        await NodeAssert.rejects(runner.run(async () => 2, { waitTimeoutMs: ConcurrentRunner.REJECT_ON_FULL }), (error: unknown) => {

            NodeAssert.ok(error instanceof E.E_CONCURRENCY_LIMITED);
            NodeAssert.equal(error.name, 'concurrency_limited');
            NodeAssert.deepEqual(error.context, { concurrency: 1 });
            NodeAssert.equal(error.origin, null);
            return true;
        });
        hold.resolve();
        await running;
    });

    NodeTest.it('B-E-00004: per-call timeout overrides and construction snapshots are honored', async (ctx) => {

        ctx.mock.timers.enable({ apis: ['setTimeout'] });
        const options = { concurrency: 1, defaultWaitTimeoutMs: 10 as number };
        const runner = new ConcurrentRunner(options);
        options.concurrency = 2;
        options.defaultWaitTimeoutMs = ConcurrentRunner.REJECT_ON_FULL;
        const hold = gate<void>();
        const running = runner.run(() => hold.promise);
        await NodeAssert.rejects(runner.run(async () => 1, { waitTimeoutMs: ConcurrentRunner.REJECT_ON_FULL }), E.E_CONCURRENCY_LIMITED);
        const timed = runner.run(async () => 2, { waitTimeoutMs: 1 });
        const timedOut = NodeAssert.rejects(timed, E_TIMEOUT);
        const inherited = runner.run(async () => 3);
        const unlimited = runner.run(async () => 4, { waitTimeoutMs: ConcurrentRunner.NO_WAIT_TIMEOUT });
        ctx.mock.timers.tick(1);
        await timedOut;
        hold.resolve();
        await running;
        NodeAssert.deepEqual(await Promise.all([inherited, unlimited]), [3, 4]);

        const noWait = new ConcurrentRunner({ concurrency: 1, defaultWaitTimeoutMs: ConcurrentRunner.REJECT_ON_FULL });
        const secondHold = gate<void>();
        const secondRunning = noWait.run(() => secondHold.promise);
        const override = noWait.run(async () => 5, { waitTimeoutMs: 1 });
        const overrideRejected = NodeAssert.rejects(override, E_TIMEOUT);
        ctx.mock.timers.tick(1);
        await overrideRejected;
        secondHold.resolve();
        await secondRunning;
    });

    NodeTest.it('B-E-00005: maximum timer expires at its full duration', async (ctx) => {

        ctx.mock.timers.enable({ apis: ['setTimeout'] });
        const runner = new ConcurrentRunner({ concurrency: 1 });
        const hold = gate<void>();
        const running = runner.run(() => hold.promise);
        let settled = false;
        const waiting = runner.run(async () => 1, { waitTimeoutMs: 0x7FFFFFFF });
        const rejected = NodeAssert.rejects(waiting, E_TIMEOUT);
        void waiting.catch(() => {

            settled = true;
        });
        ctx.mock.timers.tick(0x7FFFFFFE);
        await Promise.resolve();
        NodeAssert.equal(settled, false);
        ctx.mock.timers.tick(1);
        await rejected;
        hold.resolve();
        await running;
    });

    NodeTest.it('B-E-00006: timeout and abort clean listeners regardless of which occurs first', async (ctx) => {

        ctx.mock.timers.enable({ apis: ['setTimeout'] });
        const clear = ctx.mock.method(globalThis, 'clearTimeout');
        const runner = new ConcurrentRunner({ concurrency: 1 });
        const hold = gate<void>();
        const running = runner.run(() => hold.promise);
        const first = new AbortController();
        const aborted = runner.run(async () => 1, { signal: first.signal, waitTimeoutMs: 10 });
        const abortRejection = NodeAssert.rejects(aborted, E_ABORTED);
        NodeAssert.equal(getEventListeners(first.signal, 'abort').length, 1);
        first.abort();
        await abortRejection;
        NodeAssert.equal(getEventListeners(first.signal, 'abort').length, 0);
        NodeAssert.equal(clear.mock.callCount(), 1);
        ctx.mock.timers.tick(10);

        const second = new AbortController();
        const timed = runner.run(async () => 2, { signal: second.signal, waitTimeoutMs: 10 });
        const timeoutRejection = NodeAssert.rejects(timed, E_TIMEOUT);
        NodeAssert.equal(getEventListeners(second.signal, 'abort').length, 1);
        ctx.mock.timers.tick(10);
        await timeoutRejection;
        NodeAssert.equal(getEventListeners(second.signal, 'abort').length, 0);
        NodeAssert.equal(clear.mock.callCount(), 2);
        second.abort();

        const third = new AbortController();
        const admitted = runner.run(async () => 3, { signal: third.signal, waitTimeoutMs: 10 });
        NodeAssert.equal(getEventListeners(third.signal, 'abort').length, 1);
        hold.resolve();
        await running;
        NodeAssert.equal(await admitted, 3);
        NodeAssert.equal(getEventListeners(third.signal, 'abort').length, 0);
        NodeAssert.equal(clear.mock.callCount(), 3);
        ctx.mock.timers.tick(10);
    });

    NodeTest.it('B-M-00006: getters expose the limit and count actual running tasks', async () => {

        const runner = new ConcurrentRunner({ concurrency: 2 });
        NodeAssert.equal(runner.concurrency, 2);
        NodeAssert.equal(runner.runningTasks, 0);
        NodeAssert.equal(runner.pendingTasks, 0);
        if (false) {

            // @ts-expect-error Public properties are read-only.
            runner.runningTasks = 3;
            // @ts-expect-error Public properties are read-only.
            runner.pendingTasks = 3;
        }

        const first = gate<void>();
        const second = gate<void>();
        const a = runner.run(async () => {

            NodeAssert.equal(runner.runningTasks, 1);
            await first.promise;
        });
        const b = runner.run(async () => {

            NodeAssert.equal(runner.runningTasks, 2);
            await second.promise;
        });
        NodeAssert.equal(runner.runningTasks, 2);
        first.resolve();
        await a;
        NodeAssert.equal(runner.runningTasks, 1);
        second.resolve();
        await b;
        NodeAssert.equal(runner.runningTasks, 0);
    });

    NodeTest.it('B-F-00007: getters track failure and cooperative cancellation accurately', async () => {

        const runner = new ConcurrentRunner({ concurrency: 1 });
        const first = gate<void>();
        const controller = new AbortController();
        const task = runner.run(() => first.promise, { signal: controller.signal });
        controller.abort();
        NodeAssert.equal(runner.runningTasks, 1);
        first.resolve();
        await task;
        NodeAssert.equal(runner.runningTasks, 0);

        const taskError = new Error('cancelled');
        const cancelController = new AbortController();
        const cancelled = runner.run((ctx) => new Promise<void>((_resolve, reject) => {

            NodeAssert.equal(runner.runningTasks, 1);
            ctx.signal!.addEventListener('abort', () => reject(taskError), { once: true });
        }), { signal: cancelController.signal });
        const rejection = NodeAssert.rejects(cancelled, (error: unknown) => error === taskError);
        cancelController.abort();
        await rejection;
        NodeAssert.equal(runner.runningTasks, 0);

        await NodeAssert.rejects(runner.run(async () => {

            NodeAssert.equal(runner.runningTasks, 1);
            throw taskError;
        }), (error: unknown) => error === taskError);
        NodeAssert.equal(runner.runningTasks, 0);
    });

    NodeTest.it('B-E-00007: reserved slots do not count as running before task invocation', async () => {

        const runner = new ConcurrentRunner({ concurrency: 1 });
        const first = gate<void>();
        const controller = new AbortController();
        const active = runner.run(() => first.promise);
        let started = false;
        const waiting = runner.run(async () => {

            started = true;
        }, { signal: controller.signal });
        const rejected = NodeAssert.rejects(waiting, E_ABORTED);
        NodeAssert.equal(runner.runningTasks, 1);
        NodeAssert.equal(runner.pendingTasks, 1);
        first.resolve();
        queueMicrotask(() => {

            NodeAssert.equal(runner.runningTasks, 0);
            NodeAssert.equal(runner.pendingTasks, 0);
            controller.abort();
        });
        await active;
        await rejected;
        NodeAssert.equal(started, false);
        NodeAssert.equal(runner.runningTasks, 0);
    });
});
