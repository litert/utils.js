/* eslint-disable */
import * as NodeTest from 'node:test';
import * as NodeAssert from 'node:assert';
import { EmitterStore } from './EmitterStore.js';
import { EventStore } from './EventStore.js';
import * as E from '../Errors.js';

NodeTest.describe('Module Async - Internal Class EmitterStore', () => {

    NodeTest.it('B-M-00001: Starts empty and stores listener order and registration metadata', () => {

        const owner = {};
        const store = new EmitterStore(owner);
        NodeAssert.deepStrictEqual(store.getEventNames(), []);
        NodeAssert.deepStrictEqual(store.getListenerList('missing'), []);
        NodeAssert.strictEqual(store.hasListener('missing'), false);
        const first = () => {};
        const prepended = () => {};
        store.add('data', first);
        store.add('data', prepended, true, true);
        const records = store.getListenerList('data');
        NodeAssert.deepStrictEqual(records.map(record => record.plainListener), [prepended, first]);
        NodeAssert.deepStrictEqual(records.map(record => record.once), [true, false]);
        NodeAssert.strictEqual(store.hasListener('data'), true);
        NodeAssert.deepStrictEqual(store.getEventNames(), ['data']);
    });

    NodeTest.it('B-M-00002: Follows live shared defaults until an instance limit is set', context => {

        const original = EmitterStore.defaultMaxListeners;
        context.after(() => { EmitterStore.defaultMaxListeners = original; });
        EmitterStore.defaultMaxListeners = 3;
        const inherited = new EmitterStore({});
        const overridden = new EmitterStore({});
        NodeAssert.strictEqual(inherited.getMaxListeners(), 3);
        overridden.setMaxListeners(2);
        EmitterStore.defaultMaxListeners = 5;
        NodeAssert.strictEqual(EmitterStore.defaultMaxListeners, 5);
        NodeAssert.strictEqual(inherited.getMaxListeners(), 5);
        NodeAssert.strictEqual(overridden.getMaxListeners(), 2);
    });

    NodeTest.it('B-M-00003: Plain and wrapper removals recycle empty buckets and preserve other events', () => {

        const store = new EmitterStore({});
        const listener = () => {};
        store.add('data', listener);
        store.add('data', listener);
        store.add('other', listener);
        const [first, last] = store.getListenerList('data');
        NodeAssert.strictEqual(store.removeByPlainListener('data', listener), last);
        NodeAssert.strictEqual(store.hasListener('data'), true);
        NodeAssert.strictEqual(store.removeByWrapper(first), true);
        NodeAssert.strictEqual(store.hasListener('data'), false);
        NodeAssert.deepStrictEqual(store.getListenerList('data'), []);
        NodeAssert.deepStrictEqual(store.getEventNames(), ['other']);
        NodeAssert.strictEqual(store.removeByPlainListener('other', listener)?.plainListener, listener);
        NodeAssert.deepStrictEqual(store.getEventNames(), []);
    });

    NodeTest.it('B-M-00004: Removes one event or resets all events without affecting later registrations', () => {

        const store = new EmitterStore({});
        const symbol = Symbol('event');
        const listener = () => {};
        store.add('data', listener);
        store.add(symbol, listener);
        store.removeByEvent('missing');
        store.removeByEvent('data');
        NodeAssert.deepStrictEqual(store.getEventNames(), [symbol]);
        NodeAssert.strictEqual(store.hasListener(symbol), true);
        store.removeAll();
        NodeAssert.deepStrictEqual(store.getEventNames(), []);
        NodeAssert.strictEqual(store.hasListener(symbol), false);
        store.removeAll();
        store.add('__proto__', listener);
        NodeAssert.strictEqual(store.hasListener('__proto__'), true);
        NodeAssert.strictEqual(store.getListenerList('__proto__')[0].plainListener, listener);
    });

    NodeTest.it('B-M-00005: Warns once per bucket with exact context without blocking registrations', context => {

        const warnings: unknown[] = [];
        context.mock.method(console, 'warn', (warning: unknown) => { warnings.push(warning); });
        const owner = {};
        const store = new EmitterStore(owner);
        const event = Symbol('data');
        const listener = () => {};
        store.setMaxListeners(1);
        store.add(event, listener);
        NodeAssert.strictEqual(warnings.length, 0);
        store.add(event, listener);
        store.add(event, listener);
        NodeAssert.strictEqual(warnings.length, 1);
        NodeAssert.strictEqual(store.getListenerList(event).length, 3);
        const warning = warnings[0];
        NodeAssert.ok(warning instanceof E.E_MAX_LISTENERS_EXCEEDED);
        NodeAssert.deepStrictEqual(warning.context, {
            'emitter': owner, 'eventName': event, 'listenerCount': 2, 'maxListeners': 1,
        });
        store.add('other', listener);
        store.add('other', listener);
        NodeAssert.strictEqual(warnings.length, 2);
    });

    NodeTest.it('B-E-00001: Accepts safe boundary limits and disables warnings for zero and Infinity', context => {

        const warning = context.mock.method(console, 'warn', () => {});
        for (const limit of [0, Infinity, Number.MAX_SAFE_INTEGER]) {

            const store = new EmitterStore({});
            store.setMaxListeners(limit);
            NodeAssert.strictEqual(store.getMaxListeners(), limit);
            for (let index = 0; index < 4; index++) {

                store.add('data', () => {});
            }
            NodeAssert.strictEqual(store.getListenerList('data').length, 4);
        }
        NodeAssert.strictEqual(warning.mock.callCount(), 0);
    });

    NodeTest.it('W-E-00001: Missing raw and legal foreign wrapper removals preserve populated buckets', () => {

        const store = new EmitterStore({});
        const listener = () => {};
        const absent = () => {};
        const foreign = new EventStore('data', {});
        foreign.add(listener);
        const foreignRecord = foreign.getAll()[0];
        NodeAssert.strictEqual(store.removeByWrapper(foreignRecord), false);
        NodeAssert.strictEqual(store.removeByPlainListener('missing', absent), undefined);
        store.add('data', listener);
        NodeAssert.strictEqual(store.removeByWrapper(foreignRecord), false);
        NodeAssert.strictEqual(store.removeByPlainListener('data', absent), undefined);
        const ownRecord = store.getListenerList('data')[0];
        NodeAssert.strictEqual(store.getListenerList('data').length, 1);
        NodeAssert.strictEqual(store.removeByWrapper(ownRecord), true);
        NodeAssert.strictEqual(store.removeByWrapper(ownRecord), false);
        NodeAssert.deepStrictEqual(store.getEventNames(), []);
    });

    NodeTest.it('W-E-00002: Bucket cleanup and resets renew the warning lifecycle', context => {

        const warning = context.mock.method(console, 'warn', () => {});
        const store = new EmitterStore({});
        const listener = () => {};
        store.setMaxListeners(1);
        for (const reset of ['raw', 'wrapper', 'event', 'all']) {

            store.add('data', listener);
            store.add('data', listener);
            const warned = warning.mock.callCount();
            store.removeByPlainListener('data', listener);
            store.add('data', listener);
            NodeAssert.strictEqual(warning.mock.callCount(), warned);
            if (reset === 'raw') {

                store.removeByPlainListener('data', listener);
                store.removeByPlainListener('data', listener);
            }
            else if (reset === 'wrapper') {

                for (const record of [...store.getListenerList('data')]) {

                    NodeAssert.strictEqual(store.removeByWrapper(record), true);
                }
            }
            else if (reset === 'event') {

                store.removeByEvent('data');
            }
            else {

                store.removeAll();
            }
            NodeAssert.strictEqual(store.hasListener('data'), false);
        }
        store.add('data', listener);
        store.add('data', listener);
        NodeAssert.strictEqual(warning.mock.callCount(), 5);
    });

    NodeTest.it('B-U-00001: Preserves reserved keys, numeric ordering and string-before-symbol enumeration', () => {

        /**
         * @undocumented
         * Preserve the legal name patterns accepted by the null-prototype event table.
         */
        const store = new EmitterStore({});
        const symbol = Symbol('first');
        const listener = () => {};
        for (const event of [symbol, '10', '2', '__proto__', 'constructor', '']) {

            store.add(event, listener);
            NodeAssert.strictEqual(store.hasListener(event), true);
        }
        NodeAssert.deepStrictEqual(store.getEventNames(), ['2', '10', '__proto__', 'constructor', '', symbol]);
        store.removeAll();
        NodeAssert.deepStrictEqual(store.getEventNames(), []);
    });
});
