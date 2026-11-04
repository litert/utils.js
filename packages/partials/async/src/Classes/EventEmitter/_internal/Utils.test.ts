/* eslint-disable */
import * as NodeTest from 'node:test';
import * as NodeAssert from 'node:assert';
import * as NodeEvents from 'node:events';
import * as Utils from './Utils.js';
import type * as tL from '../Typings.js';

NodeTest.describe('Module Async - Internal Class EmitterStrategy', () => {

    NodeTest.it('B-M-00001: Constructs an emitter adapter and forwards a one-time callback with arguments', () => {

        const emitter = new NodeEvents.EventEmitter();
        const strategy = Utils.createStrategy(emitter);
        const event = Symbol('data');
        const calls: unknown[][] = [];
        strategy.once(event, (...args) => { calls.push(args); });
        NodeAssert.strictEqual(emitter.listenerCount(event), 1);
        emitter.emit(event, 1, 'two');
        emitter.emit(event, 3, 'ignored');
        NodeAssert.deepStrictEqual(calls, [[1, 'two']]);
        NodeAssert.strictEqual(emitter.listenerCount(event), 0);
    });

    NodeTest.it('B-M-00002: Off removes its registration while preserving unrelated listeners', () => {

        const emitter = new NodeEvents.EventEmitter();
        const strategy = Utils.createStrategy(emitter);
        const calls: string[] = [];
        const own = () => { calls.push('own'); };
        const other = () => { calls.push('other'); };
        emitter.on('data', other);
        strategy.once('data', own);
        strategy.off('data', own);
        NodeAssert.deepStrictEqual(emitter.listeners('data'), [other]);
        emitter.emit('data');
        NodeAssert.deepStrictEqual(calls, ['other']);
    });

    NodeTest.it('W-E-00001: Off before registration or after one-time consumption is harmless', () => {

        const emitter = new NodeEvents.EventEmitter();
        const strategy = Utils.createStrategy(emitter);
        let count = 0;
        const listener = () => { count++; };
        strategy.off('data', listener);
        strategy.once('data', listener);
        emitter.emit('data');
        strategy.off('data', listener);
        emitter.emit('data');
        NodeAssert.strictEqual(count, 1);
        NodeAssert.strictEqual(emitter.listenerCount('data'), 0);
    });
});

NodeTest.describe('Module Async - Internal Class EventTargetStrategy', () => {

    NodeTest.it('B-M-00001: Constructs a target adapter and forwards the original event exactly once', () => {

        const target = new EventTarget();
        const strategy = Utils.createStrategy(target);
        const calls: unknown[] = [];
        const event = new Event('data');
        strategy.once('data', original => { calls.push(original); });
        target.dispatchEvent(event);
        target.dispatchEvent(new Event('data'));
        NodeAssert.deepStrictEqual(calls, [event]);
    });

    NodeTest.it('B-M-00002: Off removes its callback while preserving another event listener', () => {

        const target = new EventTarget();
        const strategy = Utils.createStrategy(target);
        const calls: string[] = [];
        const own = () => { calls.push('own'); };
        const other = () => { calls.push('other'); };
        target.addEventListener('data', other);
        strategy.once('data', own);
        strategy.off('data', own);
        target.dispatchEvent(new Event('data'));
        NodeAssert.deepStrictEqual(calls, ['other']);
        target.removeEventListener('data', other);
    });

    NodeTest.it('W-E-00001: Off before registration or after one-time consumption is harmless', () => {

        const target = new EventTarget();
        const strategy = Utils.createStrategy(target);
        let count = 0;
        const listener = () => { count++; };
        strategy.off('data', listener);
        strategy.once('data', listener);
        target.dispatchEvent(new Event('data'));
        strategy.off('data', listener);
        target.dispatchEvent(new Event('data'));
        NodeAssert.strictEqual(count, 1);
    });
});

NodeTest.describe('Module Async - Internal Utils valid inputs', () => {

    NodeTest.it('B-M-00001: Guards distinguish valid source kinds and validators accept legal contracts', () => {

        const emitter = new NodeEvents.EventEmitter();
        const target = new EventTarget();
        NodeAssert.strictEqual(Utils.isCompatibleEmitter(emitter), true);
        NodeAssert.strictEqual(Utils.isCompatibleEmitter(target), false);
        NodeAssert.strictEqual(Utils.isEventTarget(target), true);
        NodeAssert.strictEqual(Utils.isEventTarget(emitter), false);
        const listener = () => {};
        for (const event of ['', 'data', '__proto__', Symbol('data')]) {

            NodeAssert.doesNotThrow(() => Utils.validateEventName(event));
            NodeAssert.doesNotThrow(() => Utils.validateListenerCallback(event, listener));
        }
        for (const limit of [0, 1, Number.MAX_SAFE_INTEGER, Infinity]) {

            NodeAssert.doesNotThrow(() => Utils.validateMaxListeners(limit));
        }
        const options: tL.IEventOnceOptions = { 'signal': new AbortController().signal };
        const signal = options.signal;
        NodeAssert.doesNotThrow(() => Utils.validateOnceOptions(options));
        NodeAssert.strictEqual(options.signal, signal);
        NodeAssert.doesNotThrow(() => Utils.validateOnceOptions({}));
    });

    NodeTest.it('B-M-00002: Creates a private dependent signal preserving the original abort reason', () => {

        const controller = new AbortController();
        const dependent = Utils.prepareAbortSignal(controller.signal);
        NodeAssert.ok(dependent instanceof AbortSignal);
        NodeAssert.notStrictEqual(dependent, controller.signal);
        NodeAssert.strictEqual(dependent.aborted, false);
        const reason = new Error('cancelled');
        controller.abort(reason);
        NodeAssert.strictEqual(dependent.aborted, true);
        NodeAssert.strictEqual(dependent.reason, reason);
        NodeAssert.strictEqual(controller.signal.reason, reason);
    });

    NodeTest.it('B-E-00001: Preserves absent and already-aborted source signal states', () => {

        NodeAssert.strictEqual(Utils.prepareAbortSignal(undefined), undefined);
        const reason = new Error('already cancelled');
        const source = AbortSignal.abort(reason);
        const dependent = Utils.prepareAbortSignal(source);
        NodeAssert.ok(dependent instanceof AbortSignal);
        NodeAssert.notStrictEqual(dependent, source);
        NodeAssert.strictEqual(dependent.aborted, true);
        NodeAssert.strictEqual(dependent.reason, reason);
    });

    NodeTest.it('B-E-00002: Callable sources with valid subscription methods retain their source contracts', () => {

        const emitter = new NodeEvents.EventEmitter();
        const callableEmitter = Object.assign(
            () => undefined,
            {
                'once': emitter.once.bind(emitter),
                'removeListener': emitter.removeListener.bind(emitter),
            },
        );
        const target = new EventTarget();
        const callableTarget = Object.assign(
            () => undefined,
            {
                'addEventListener': target.addEventListener.bind(target),
                'removeEventListener': target.removeEventListener.bind(target),
                'dispatchEvent': target.dispatchEvent.bind(target),
            },
        );

        NodeAssert.strictEqual(Utils.isCompatibleEmitter(callableEmitter), true);
        NodeAssert.strictEqual(Utils.isEventTarget(callableEmitter), false);
        NodeAssert.strictEqual(Utils.isEventTarget(callableTarget), true);
        NodeAssert.strictEqual(Utils.isCompatibleEmitter(callableTarget), false);

        const received: unknown[][] = [];
        Utils.createStrategy(callableEmitter).once('data', (...args) => { received.push(args); });
        emitter.emit('data', 7);
        const event = new Event('data');
        Utils.createStrategy(callableTarget).once('data', (...args) => { received.push(args); });
        callableTarget.dispatchEvent(event);
        NodeAssert.deepStrictEqual(received, [[7], [event]]);
    });

    NodeTest.it('B-U-00001: Composite signals preserve the first originating reason and abort once', () => {

        /**
         * @undocumented
         * Preserve dependent-signal behavior when the caller already composed its sources.
         */
        const first = new AbortController();
        const second = new AbortController();
        const composite = AbortSignal.any([first.signal, second.signal]);
        const dependent = Utils.prepareAbortSignal(composite);
        NodeAssert.ok(dependent instanceof AbortSignal);
        let abortCount = 0;
        dependent.addEventListener('abort', () => { abortCount++; });
        const reason = { 'operation': 'second source' };
        second.abort(reason);
        first.abort(new Error('later cancellation'));
        NodeAssert.strictEqual(abortCount, 1);
        NodeAssert.strictEqual(dependent.reason, reason);
        NodeAssert.strictEqual(composite.reason, reason);
        NodeAssert.strictEqual(first.signal.aborted, true);
    });
});
