/* eslint-disable */
import * as NodeTest from 'node:test';
import * as NodeAssert from 'node:assert';
import { getEventListeners } from 'node:events';
import { sleepUntil } from './SleepUntil.js';
import * as E from '../Errors.js';

const START_MS = 1_700_000_000_000;
const WAIT_MS = 100;
const MAX_TIMER_MS = 0x7FFF_FFFF;

NodeTest.describe('Module Async - Function SleepUntil', () => {

    // Black-box: deadline, optional signal and long waits.
    NodeTest.it('B-M-00001: Should resolve only after the future deadline', async (ctx) => {

        ctx.mock.timers.enable({ 'apis': ['Date', 'setTimeout'], 'now': START_MS });
        const onResolved = ctx.mock.fn();
        const pending = sleepUntil(START_MS + WAIT_MS).then(onResolved);

        ctx.mock.timers.tick(WAIT_MS - 1);
        await Promise.resolve();
        NodeAssert.strictEqual(onResolved.mock.callCount(), 0);

        ctx.mock.timers.tick(1);
        await pending;
        NodeAssert.strictEqual(onResolved.mock.callCount(), 1);
        NodeAssert.deepStrictEqual(onResolved.mock.calls[0].arguments, [undefined]);
        NodeAssert.strictEqual(Date.now(), START_MS + WAIT_MS);
    });

    NodeTest.it('B-M-00002: Should resolve with a live abort signal', async (ctx) => {

        ctx.mock.timers.enable({ 'apis': ['Date', 'setTimeout'], 'now': START_MS });
        const ac = new AbortController();
        const pending = sleepUntil(START_MS + WAIT_MS, ac.signal);

        ctx.mock.timers.tick(WAIT_MS);
        NodeAssert.strictEqual(await pending, undefined);
        NodeAssert.strictEqual(ac.signal.aborted, false);
        ac.abort();
    });

    NodeTest.it('B-M-00003: Should wait beyond the maximum native timer delay', async (ctx) => {

        ctx.mock.timers.enable({ 'apis': ['Date', 'setTimeout'], 'now': START_MS });
        const deadline = START_MS + MAX_TIMER_MS + WAIT_MS;
        const onResolved = ctx.mock.fn();
        const pending = sleepUntil(deadline).then(onResolved);

        ctx.mock.timers.tick(MAX_TIMER_MS);
        await Promise.resolve();
        NodeAssert.strictEqual(onResolved.mock.callCount(), 0);
        ctx.mock.timers.tick(WAIT_MS);
        await pending;
        NodeAssert.strictEqual(onResolved.mock.callCount(), 1);
        NodeAssert.strictEqual(Date.now(), deadline);
    });

    // Black-box: cancellation and elapsed deadlines.
    NodeTest.it('B-F-00001: Should reject with E_ABORTED when cancelled', async (ctx) => {

        ctx.mock.timers.enable({ 'apis': ['Date', 'setTimeout'], 'now': START_MS });
        const ac = new AbortController();
        const timerSpy = ctx.mock.method(globalThis, 'setTimeout');
        const pending = sleepUntil(START_MS + WAIT_MS, ac.signal);
        const rejected = NodeAssert.rejects(pending, E.E_ABORTED);

        ctx.mock.timers.tick(1);
        ac.abort(new Error('Publication cancelled.'));
        await rejected;
        NodeAssert.strictEqual(Date.now(), START_MS + 1);
        NodeAssert.strictEqual(getEventListeners(ac.signal, 'abort').length, 0);
        ctx.mock.timers.tick(WAIT_MS);
        NodeAssert.strictEqual(timerSpy.mock.callCount(), 1);
    });

    NodeTest.it('B-F-00002: Should reject an already aborted future wait without timers', async (ctx) => {

        ctx.mock.timers.enable({ 'apis': ['Date', 'setTimeout'], 'now': START_MS });
        const ac = new AbortController();
        ac.abort();
        const timerSpy = ctx.mock.method(globalThis, 'setTimeout');

        await NodeAssert.rejects(sleepUntil(START_MS + WAIT_MS, ac.signal), E.E_ABORTED);
        NodeAssert.strictEqual(Date.now(), START_MS);
        NodeAssert.strictEqual(timerSpy.mock.callCount(), 0);
        NodeAssert.strictEqual(getEventListeners(ac.signal, 'abort').length, 0);
    });

    NodeTest.it('B-E-00001: Should resolve reached and past deadlines without timers', async (ctx) => {

        ctx.mock.timers.enable({ 'apis': ['Date', 'setTimeout'], 'now': START_MS });
        const timerSpy = ctx.mock.method(globalThis, 'setTimeout');

        for (const timestamp of [START_MS, START_MS - 1, 0, -1]) {

            NodeAssert.strictEqual(await sleepUntil(timestamp), undefined, `timestamp: ${timestamp}`);
        }

        NodeAssert.strictEqual(timerSpy.mock.callCount(), 0);
        NodeAssert.strictEqual(Date.now(), START_MS);
    });

    NodeTest.it('B-E-00002: Should resolve elapsed deadlines even with an aborted signal', async (ctx) => {

        ctx.mock.timers.enable({ 'apis': ['Date', 'setTimeout'], 'now': START_MS });
        const ac = new AbortController();
        ac.abort();
        const timerSpy = ctx.mock.method(globalThis, 'setTimeout');

        NodeAssert.strictEqual(await sleepUntil(START_MS, ac.signal), undefined);
        NodeAssert.strictEqual(await sleepUntil(START_MS - 1, ac.signal), undefined);
        NodeAssert.strictEqual(timerSpy.mock.callCount(), 0);
    });

    NodeTest.it('B-U-00001: Should preserve independent concurrent waits', async (ctx) => {

        /**
         * @undocumented
         * Concurrent waits keep separate deadlines across compatible updates.
         */
        ctx.mock.timers.enable({ 'apis': ['Date', 'setTimeout'], 'now': START_MS });
        const durations = [1, WAIT_MS, MAX_TIMER_MS];
        const completed: number[] = [];
        const pending = durations.map((duration) => sleepUntil(START_MS + duration).then(() => {

            completed.push(duration);
        }));
        let elapsed = 0;

        for (let index = 0; index < durations.length; index++) {

            ctx.mock.timers.tick(durations[index] - elapsed);
            await pending[index];
            NodeAssert.deepStrictEqual(completed, durations.slice(0, index + 1));
            elapsed = durations[index];
        }

        await Promise.all(pending);
    });

    // White-box: timer boundaries and rechecking the wall clock on each wake.
    NodeTest.it('W-E-00001: Should cap each timer and handle exact timer multiples', async (ctx) => {

        ctx.mock.timers.enable({ 'apis': ['Date', 'setTimeout'], 'now': START_MS });
        const timerSpy = ctx.mock.method(globalThis, 'setTimeout');

        for (const duration of [1, MAX_TIMER_MS, MAX_TIMER_MS + 1, MAX_TIMER_MS * 2]) {

            const firstCall = timerSpy.mock.callCount();
            const deadline = Date.now() + duration;
            const pending = sleepUntil(deadline);
            let remaining = duration;

            while (remaining > 0) {

                const segment = Math.min(remaining, MAX_TIMER_MS);
                ctx.mock.timers.tick(segment);
                await Promise.resolve();
                remaining -= segment;
            }

            NodeAssert.strictEqual(await pending, undefined);
            NodeAssert.strictEqual(Date.now(), deadline);
            const delays = timerSpy.mock.calls.slice(firstCall).map((call) => call.arguments[1]);
            const expectedDelays = duration <= MAX_TIMER_MS
                ? [duration]
                : [MAX_TIMER_MS, duration - MAX_TIMER_MS];
            NodeAssert.deepStrictEqual(delays, expectedDelays, `duration: ${duration}`);
        }
    });

    NodeTest.it('W-E-00002: Should extend a wait when the wall clock moves backward', async (ctx) => {

        ctx.mock.timers.enable({ 'apis': ['Date', 'setTimeout'], 'now': START_MS });
        const onResolved = ctx.mock.fn();
        const pending = sleepUntil(START_MS + WAIT_MS).then(onResolved);

        ctx.mock.timers.setTime(START_MS - WAIT_MS);
        ctx.mock.timers.tick(WAIT_MS);
        await Promise.resolve();
        NodeAssert.strictEqual(Date.now(), START_MS);
        NodeAssert.strictEqual(onResolved.mock.callCount(), 0);

        ctx.mock.timers.tick(WAIT_MS);
        await pending;
        NodeAssert.strictEqual(onResolved.mock.callCount(), 1);
        NodeAssert.strictEqual(Date.now(), START_MS + WAIT_MS);
    });

    NodeTest.it('W-E-00003: Should resolve at the next wake after a forward clock change', async (ctx) => {

        ctx.mock.timers.enable({ 'apis': ['Date', 'setTimeout'], 'now': START_MS });
        const timerSpy = ctx.mock.method(globalThis, 'setTimeout');
        const pending = sleepUntil(START_MS + MAX_TIMER_MS + WAIT_MS);

        ctx.mock.timers.setTime(START_MS + MAX_TIMER_MS + WAIT_MS);
        ctx.mock.timers.tick(MAX_TIMER_MS);
        NodeAssert.strictEqual(await pending, undefined);
        NodeAssert.strictEqual(timerSpy.mock.callCount(), 1);
    });

    NodeTest.it('W-F-00001: Should cancel a later segment of a long wait', async (ctx) => {

        ctx.mock.timers.enable({ 'apis': ['Date', 'setTimeout'], 'now': START_MS });
        const ac = new AbortController();
        const timerSpy = ctx.mock.method(globalThis, 'setTimeout');
        const clearSpy = ctx.mock.method(globalThis, 'clearTimeout');
        const pending = sleepUntil(START_MS + MAX_TIMER_MS + WAIT_MS, ac.signal);
        const rejected = NodeAssert.rejects(pending, E.E_ABORTED);

        ctx.mock.timers.tick(MAX_TIMER_MS);
        await Promise.resolve();
        NodeAssert.strictEqual(timerSpy.mock.callCount(), 2);
        ac.abort();
        await rejected;
        NodeAssert.ok(clearSpy.mock.calls.some((call) =>
            call.arguments[0] === timerSpy.mock.calls[1].result));
        NodeAssert.strictEqual(getEventListeners(ac.signal, 'abort').length, 0);
    });

    NodeTest.it('W-E-00004: [BUG] Should release the abort listener after normal completion', async (ctx) => {

        ctx.mock.timers.enable({ 'apis': ['Date', 'setTimeout'], 'now': START_MS });
        const ac = new AbortController();
        ctx.after(() => ac.abort());
        const pending = sleepUntil(START_MS + WAIT_MS, ac.signal);

        ctx.mock.timers.tick(WAIT_MS);
        NodeAssert.strictEqual(await pending, undefined);
        NodeAssert.strictEqual(getEventListeners(ac.signal, 'abort').length, 0);
    });
});
