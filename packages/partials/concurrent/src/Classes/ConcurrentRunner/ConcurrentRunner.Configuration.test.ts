/* eslint-disable */
import * as NodeTest from 'node:test';
import * as NodeAssert from 'node:assert/strict';
import { E_ABORTED, E_TIMEOUT } from '@litert/utils-async';
import { ConcurrentRunner } from './ConcurrentRunner.js';
import * as E from './Errors.js';

interface IGate {
    promise: Promise<void>;
    resolve: () => void;
}

function gate(): IGate {

    let resolve!: () => void;
    const promise = new Promise<void>((finish) => {

        resolve = finish;
    });
    return { promise, resolve };
}

NodeTest.describe('Module Concurrent - ConcurrentRunner configuration', () => {

    NodeTest.it('B-M-00001: increasing concurrency grants multiple waiting tasks in FIFO order', async () => {

        const runner = new ConcurrentRunner({ concurrency: 1 });
        const gates = [gate(), gate(), gate(), gate()];
        const started: number[] = [];
        const tasks = gates.map((item, index) => runner.run(async () => {

            started.push(index);
            await item.promise;
        }));
        NodeAssert.deepEqual(started, [0]);
        NodeAssert.equal(runner.pendingTasks, 3);
        runner.concurrency = 3;
        NodeAssert.equal(runner.concurrency, 3);
        NodeAssert.equal(runner.pendingTasks, 1);
        NodeAssert.deepEqual(started, [0]);
        await Promise.resolve();
        NodeAssert.deepEqual(started, [0, 1, 2]);
        NodeAssert.equal(runner.runningTasks, 3);
        gates[0].resolve();
        await tasks[0];
        await Promise.resolve();
        NodeAssert.deepEqual(started, [0, 1, 2, 3]);
        gates[1].resolve();
        gates[2].resolve();
        gates[3].resolve();
        await Promise.all(tasks);
    });

    NodeTest.it('B-M-00002: lowering concurrency leaves tasks running and waits for sufficient capacity', async () => {

        const runner = new ConcurrentRunner({ concurrency: 3 });
        const gates = [gate(), gate(), gate(), gate()];
        const started: number[] = [];
        const tasks = gates.map((item, index) => runner.run(async () => {

            started.push(index);
            await item.promise;
        }));
        runner.concurrency = 1;
        NodeAssert.equal(runner.runningTasks, 3);
        gates[0].resolve();
        await tasks[0];
        NodeAssert.deepEqual(started, [0, 1, 2]);
        gates[1].resolve();
        await tasks[1];
        NodeAssert.deepEqual(started, [0, 1, 2]);
        NodeAssert.equal(runner.pendingTasks, 1);
        gates[2].resolve();
        await tasks[2];
        await Promise.resolve();
        NodeAssert.deepEqual(started, [0, 1, 2, 3]);
        gates[3].resolve();
        await tasks[3];
    });

    NodeTest.it('B-E-00001: lowering immediately after an increase retains reserved slots', async () => {

        const runner = new ConcurrentRunner({ concurrency: 1 });
        const first = gate();
        const second = gate();
        const starts: number[] = [];
        const a = runner.run(async () => {

            starts.push(1);
            await first.promise;
        });
        const b = runner.run(async () => {

            starts.push(2);
            await second.promise;
        });
        const c = runner.run(async () => {

            starts.push(3);
        });
        runner.concurrency = 2;
        runner.concurrency = 1;
        NodeAssert.equal(runner.pendingTasks, 1);
        await Promise.resolve();
        NodeAssert.deepEqual(starts, [1, 2]);
        NodeAssert.equal(runner.runningTasks, 2);
        first.resolve();
        await a;
        NodeAssert.deepEqual(starts, [1, 2]);
        second.resolve();
        await Promise.all([b, c]);
        NodeAssert.deepEqual(starts, [1, 2, 3]);
    });

    NodeTest.it('B-E-00002: cancelling a reserved slot respects the newly reduced limit', async () => {

        const runner = new ConcurrentRunner({ concurrency: 1 });
        const first = gate();
        const controller = new AbortController();
        const a = runner.run(() => first.promise);
        let cancelledStarted = false;
        const b = runner.run(async () => {

            cancelledStarted = true;
        }, { signal: controller.signal });
        const rejection = NodeAssert.rejects(b, E_ABORTED);
        let nextStarted = false;
        const c = runner.run(async () => {

            nextStarted = true;
        });
        runner.concurrency = 2;
        runner.concurrency = 1;
        controller.abort();
        await rejection;
        NodeAssert.equal(cancelledStarted, false);
        NodeAssert.equal(nextStarted, false);
        NodeAssert.equal(runner.pendingTasks, 1);
        first.resolve();
        await Promise.all([a, c]);
        NodeAssert.equal(nextStarted, true);
    });

    NodeTest.it('B-F-00001: invalid assignments preserve both settings and queued work', async () => {

        const runner = new ConcurrentRunner({ concurrency: 1, defaultWaitTimeoutMs: ConcurrentRunner.NO_WAIT_TIMEOUT });
        const first = gate();
        const a = runner.run(() => first.promise);
        const b = runner.run(async () => 9);
        const invalid: unknown[] = [undefined, null, true, false, NaN, -1, 0.5, Infinity, '1', Symbol()];
        for (const value of [...invalid, 0, Number.MAX_SAFE_INTEGER + 1]) {

            NodeAssert.throws(() => { runner.concurrency = value as number; }, E.E_INVALID_CONCURRENT_RUNNER_OPTIONS);
            NodeAssert.equal(runner.concurrency, 1);
            NodeAssert.equal(runner.pendingTasks, 1);
        }
        for (const value of [undefined, null, true, false, 0, -1, 0.5, '1', Symbol(), 0x80000000]) {

            NodeAssert.throws(() => { runner.defaultWaitTimeoutMs = value as number; }, E.E_INVALID_CONCURRENT_RUNNER_OPTIONS);
            NodeAssert.equal(runner.defaultWaitTimeoutMs, ConcurrentRunner.NO_WAIT_TIMEOUT);
            NodeAssert.equal(runner.pendingTasks, 1);
        }
        first.resolve();
        await a;
        NodeAssert.equal(await b, 9);
    });

    NodeTest.it('B-M-00003: changed default applies only to subsequent waits and preserves captured timeout', async (ctx) => {

        ctx.mock.timers.enable({ apis: ['setTimeout'] });
        const runner = new ConcurrentRunner({ concurrency: 1, defaultWaitTimeoutMs: 5 });
        const first = gate();
        const a = runner.run(() => first.promise);
        const timed = runner.run(async () => 1);
        const rejection = NodeAssert.rejects(timed, (error: unknown) => {

            NodeAssert.ok(error instanceof E_TIMEOUT);
            NodeAssert.equal(error.context.waitTimeoutMs, 5);
            return true;
        });
        runner.defaultWaitTimeoutMs = ConcurrentRunner.REJECT_ON_FULL;
        NodeAssert.equal(runner.defaultWaitTimeoutMs, ConcurrentRunner.REJECT_ON_FULL);
        await NodeAssert.rejects(runner.run(async () => 2), E.E_CONCURRENCY_LIMITED);
        const overridden = runner.run(async () => 3, { waitTimeoutMs: ConcurrentRunner.NO_WAIT_TIMEOUT });
        runner.defaultWaitTimeoutMs = ConcurrentRunner.NO_WAIT_TIMEOUT;
        const unlimited = runner.run(async () => 4);
        runner.defaultWaitTimeoutMs = 20;
        NodeAssert.equal(runner.defaultWaitTimeoutMs, 20);
        ctx.mock.timers.tick(5);
        await rejection;
        first.resolve();
        await a;
        NodeAssert.deepEqual(await Promise.all([overridden, unlimited]), [3, 4]);
    });

    NodeTest.it('B-E-00003: changing concurrency inside a task admits queued work without overrun', async () => {

        const runner = new ConcurrentRunner({ concurrency: 1 });
        const first = gate();
        const entered = gate();
        const starts: number[] = [];
        const a = runner.run(async () => {

            starts.push(1);
            await first.promise;
            runner.concurrency = 2;
            starts.push(2);
            await entered.promise;
        });
        const b = runner.run(async () => {

            starts.push(3);
            entered.resolve();
        });
        first.resolve();
        await Promise.all([a, b]);
        NodeAssert.deepEqual(starts, [1, 2, 3]);
        NodeAssert.equal(runner.runningTasks, 0);
    });
});
