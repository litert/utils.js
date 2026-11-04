/* eslint-disable */
import * as NodeTest from 'node:test';
import * as NodeAssert from 'node:assert';
import * as NodeEvents from 'node:events';
import { EventEmitterStatic } from './EventEmitterStatic.js';
import { EmitterStore } from './EmitterStore.js';
import { EventEmitter } from '../EventEmitter.js';
import { E_ABORTED } from '../../../Errors.js';

interface IStaticEvents {

    'data': [text: string, count: number];
    'error': [error: Error];
}

NodeTest.describe('Module Async - Internal Class EventEmitterStatic', () => {

    NodeTest.it('B-M-00001: Delegates valid shared defaults and updates existing unconfigured stores', context => {

        const original = EventEmitterStatic.defaultMaxListeners;
        context.after(() => { EventEmitterStatic.defaultMaxListeners = original; });
        const store = new EmitterStore({});
        for (const limit of [0, 1, Number.MAX_SAFE_INTEGER, Infinity]) {

            EventEmitterStatic.defaultMaxListeners = limit;
            NodeAssert.strictEqual(EventEmitterStatic.defaultMaxListeners, limit);
            NodeAssert.strictEqual(EmitterStore.defaultMaxListeners, limit);
            NodeAssert.strictEqual(store.getMaxListeners(), limit);
        }
        EmitterStore.defaultMaxListeners = 7;
        NodeAssert.strictEqual(EventEmitterStatic.defaultMaxListeners, 7);
    });

    NodeTest.it('B-M-00002: Static once delegates typed emitters, external emitters and EventTargets', async () => {

        const typed = new EventEmitter<IStaticEvents>();
        const typedWait: Promise<[string, number]> = EventEmitterStatic.once(typed, 'data');
        typed.emit('data', 'ready', 2);
        NodeAssert.deepStrictEqual(await typedWait, ['ready', 2]);
        NodeAssert.strictEqual(typed.listenerCount('data'), 0);
        NodeAssert.strictEqual(typed.listenerCount('error'), 0);

        const external = new NodeEvents.EventEmitter();
        const externalWait = EventEmitterStatic.once(external, 'data');
        external.emit('data', 'external', 3);
        NodeAssert.deepStrictEqual(await externalWait, ['external', 3]);
        NodeAssert.strictEqual(external.listenerCount('data'), 0);
        NodeAssert.strictEqual(external.listenerCount('error'), 0);

        const target = new EventTarget();
        const event = new Event('ready');
        const targetWait: Promise<[Event]> = EventEmitterStatic.once(target, 'ready');
        target.dispatchEvent(event);
        NodeAssert.deepStrictEqual(await targetWait, [event]);
    });

    NodeTest.it('B-F-00001: Delegates error rejection and cancellation without retaining wait listeners', async () => {

        const emitter = new NodeEvents.EventEmitter();
        const failure = new Error('source failure');
        const errorWait = EventEmitterStatic.once(emitter, 'data');
        const errorAssertion = NodeAssert.rejects(errorWait, error => error === failure);
        emitter.emit('error', failure);
        await errorAssertion;
        NodeAssert.strictEqual(emitter.listenerCount('data'), 0);
        NodeAssert.strictEqual(emitter.listenerCount('error'), 0);

        const controller = new AbortController();
        const cancelled = EventEmitterStatic.once(emitter, 'data', { 'signal': controller.signal });
        const abortAssertion = NodeAssert.rejects(cancelled, error => {

            NodeAssert.ok(error instanceof E_ABORTED);
            NodeAssert.strictEqual(error.origin, failure);
            return true;
        });
        controller.abort(failure);
        await abortAssertion;
        NodeAssert.strictEqual(emitter.listenerCount('data'), 0);
        NodeAssert.strictEqual(emitter.listenerCount('error'), 0);
    });
});
