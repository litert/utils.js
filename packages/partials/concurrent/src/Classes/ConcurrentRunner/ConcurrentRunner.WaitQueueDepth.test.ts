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

NodeTest.describe('Module Concurrent - ConcurrentRunner waitQueueDepth', () => {

    NodeTest.it('B-M-00001: the default allows unlimited queued tasks', async () => {

        const runner = new ConcurrentRunner({ concurrency: 1 });
        NodeAssert.equal(ConcurrentRunner.UNLIMITED_QUEUE_DEPTH, Infinity);
        NodeAssert.equal(runner.waitQueueDepth, ConcurrentRunner.UNLIMITED_QUEUE_DEPTH);
        const hold = gate();
        const active = runner.run(() => hold.promise);
        const waiting = [1, 2, 3].map((number) => runner.run(async () => number));
        NodeAssert.equal(runner.pendingTasks, 3);
        hold.resolve();
        await active;
        NodeAssert.deepEqual(await Promise.all(waiting), [1, 2, 3]);
    });

    NodeTest.it('B-F-00001: the pending-task limit rejects the next waiter', async () => {

        const runner = new ConcurrentRunner({ concurrency: 1, waitQueueDepth: 1 });
        const hold = gate();
        const active = runner.run(() => hold.promise);
        const waiting = runner.run(async () => 1);
        await NodeAssert.rejects(runner.run(async () => 2), (error: unknown) => {

            NodeAssert.ok(error instanceof E.E_CONCURRENCY_LIMITED);
            NodeAssert.equal(error.name, 'concurrency_limited');
            NodeAssert.deepEqual(error.context, { concurrency: 1, waitQueueDepth: 1, pendingTasks: 1 });
            return true;
        });
        NodeAssert.equal(runner.pendingTasks, 1);
        hold.resolve();
        await active;
        NodeAssert.equal(await waiting, 1);
    });

    NodeTest.it('B-M-00002: a zero queue limit still allows immediate tasks but not waiting', async () => {

        const runner = new ConcurrentRunner({ concurrency: 1, waitQueueDepth: 0, defaultWaitTimeoutMs: ConcurrentRunner.NO_WAIT_TIMEOUT });
        NodeAssert.equal(await runner.run(async () => 7), 7);
        const hold = gate();
        const active = runner.run(() => hold.promise);
        await NodeAssert.rejects(runner.run(async () => 2), E.E_CONCURRENCY_LIMITED);
        await NodeAssert.rejects(runner.run(async () => 2, { waitTimeoutMs: ConcurrentRunner.NO_WAIT_TIMEOUT }), E.E_CONCURRENCY_LIMITED);
        await NodeAssert.rejects(runner.run(async () => 2, { waitTimeoutMs: ConcurrentRunner.REJECT_ON_FULL }), E.E_CONCURRENCY_LIMITED);
        NodeAssert.equal(runner.pendingTasks, 0);
        hold.resolve();
        await active;
    });

    NodeTest.it('B-M-00003: lowering the limit preserves waiters while increases allow more', async () => {

        const runner = new ConcurrentRunner({ concurrency: 1, waitQueueDepth: 2 });
        const hold = gate();
        const active = runner.run(() => hold.promise);
        const first = runner.run(async () => 1);
        const second = runner.run(async () => 2);
        runner.waitQueueDepth = 0;
        NodeAssert.equal(runner.waitQueueDepth, 0);
        NodeAssert.equal(runner.pendingTasks, 2);
        await NodeAssert.rejects(runner.run(async () => 3), E.E_CONCURRENCY_LIMITED);
        runner.waitQueueDepth = 3;
        const third = runner.run(async () => 3);
        NodeAssert.equal(runner.pendingTasks, 3);
        runner.waitQueueDepth = ConcurrentRunner.UNLIMITED_QUEUE_DEPTH;
        const fourth = runner.run(async () => 4);
        hold.resolve();
        await active;
        NodeAssert.deepEqual(await Promise.all([first, second, third, fourth]), [1, 2, 3, 4]);
    });

    NodeTest.it('B-M-00004: timeout and cancellation release waiting capacity', async (ctx) => {

        ctx.mock.timers.enable({ apis: ['setTimeout'] });
        const runner = new ConcurrentRunner({ concurrency: 1, waitQueueDepth: 1 });
        const hold = gate();
        const active = runner.run(() => hold.promise);
        const controller = new AbortController();
        const cancelled = runner.run(async () => 1, { signal: controller.signal });
        const cancelRejection = NodeAssert.rejects(cancelled, E_ABORTED);
        controller.abort();
        await cancelRejection;
        NodeAssert.equal(runner.pendingTasks, 0);
        const timed = runner.run(async () => 2, { waitTimeoutMs: 1 });
        const timeoutRejection = NodeAssert.rejects(timed, E_TIMEOUT);
        ctx.mock.timers.tick(1);
        await timeoutRejection;
        NodeAssert.equal(runner.pendingTasks, 0);
        const survivor = runner.run(async () => 3);
        hold.resolve();
        await active;
        NodeAssert.equal(await survivor, 3);
    });

    NodeTest.it('B-E-00001: granted tasks are no longer counted against the waiting limit', async () => {

        const runner = new ConcurrentRunner({ concurrency: 1, waitQueueDepth: 1 });
        const first = gate();
        const second = gate();
        const active = runner.run(() => first.promise);
        const granted = runner.run(() => second.promise);
        runner.concurrency = 2;
        NodeAssert.equal(runner.pendingTasks, 0);
        NodeAssert.equal(runner.runningTasks, 1);
        const waiting = runner.run(async () => 3);
        NodeAssert.equal(runner.pendingTasks, 1);
        first.resolve();
        second.resolve();
        await Promise.all([active, granted]);
        NodeAssert.equal(await waiting, 3);
    });

    NodeTest.it('B-F-00002: validates waitQueueDepth and snapshots constructor options', async () => {

        const options = { concurrency: 1, waitQueueDepth: 1 };
        const runner = new ConcurrentRunner(options);
        options.waitQueueDepth = 0;
        NodeAssert.equal(runner.waitQueueDepth, 1);
        const hold = gate();
        const active = runner.run(() => hold.promise);
        const waiting = runner.run(async () => 1);
        for (const value of [undefined, null, false, true, NaN, 1.5, -1, -2, Number.MAX_SAFE_INTEGER + 1]) {

            NodeAssert.throws(() => { runner.waitQueueDepth = value as number; }, E.E_INVALID_CONCURRENT_RUNNER_OPTIONS);
            NodeAssert.equal(runner.waitQueueDepth, 1);
            NodeAssert.equal(runner.pendingTasks, 1);
        }
        for (const value of [null, false, true, NaN, 1.5, -1, -2, Number.MAX_SAFE_INTEGER + 1]) {

            NodeAssert.throws(() => new ConcurrentRunner({ concurrency: 1, waitQueueDepth: value as number }), E.E_INVALID_CONCURRENT_RUNNER_OPTIONS);
        }
        runner.waitQueueDepth = Number.MAX_SAFE_INTEGER;
        NodeAssert.equal(runner.waitQueueDepth, Number.MAX_SAFE_INTEGER);
        hold.resolve();
        await active;
        NodeAssert.equal(await waiting, 1);
    });
});
