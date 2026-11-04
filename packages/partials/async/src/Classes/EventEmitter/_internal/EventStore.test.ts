/* eslint-disable */
import * as NodeTest from 'node:test';
import * as NodeAssert from 'node:assert';
import { EventStore } from './EventStore.js';

NodeTest.describe('Module Async - Internal Class EventStore', () => {

    NodeTest.it('B-M-00001: Starts empty and retains append and prepend order', () => {

        const store = new EventStore('data', {});
        const first = () => {};
        const second = () => {};
        const prepended = () => {};
        NodeAssert.strictEqual(store.count(), 0);
        NodeAssert.strictEqual(store.warned, false);
        NodeAssert.deepStrictEqual(store.getAll(), []);
        store.add(first);
        store.add(second);
        store.add(prepended, true);
        NodeAssert.strictEqual(store.count(), 3);
        NodeAssert.deepStrictEqual(store.getAll().map(record => record.plainListener), [prepended, first, second]);
    });

    NodeTest.it('B-M-00002: Wraps raw identity, event, once metadata, arguments and emitter context', () => {

        const emitter = { 'id': 'owner' };
        const event = Symbol('data');
        const store = new EventStore(event, emitter);
        const calls: unknown[] = [];
        function listener(this: unknown, ...args: unknown[]): void {

            calls.push(this, args);
        }
        store.add(listener, false, true);
        const record = store.getAll()[0];
        NodeAssert.strictEqual(record.event, event);
        NodeAssert.strictEqual(record.plainListener, listener);
        NodeAssert.strictEqual(record.once, true);
        NodeAssert.notStrictEqual(record.listener, listener);
        record.listener.call({ 'id': 'other' }, 1, 'two');
        NodeAssert.deepStrictEqual(calls, [emitter, [1, 'two']]);
        // Storage tags one-time registrations; invocation/consumption belongs to the emitter.
        NodeAssert.strictEqual(store.count(), 1);
    });

    NodeTest.it('B-M-00003: Removes the latest duplicate plain registration and returns its record', () => {

        const store = new EventStore('data', {});
        const duplicate = () => {};
        const other = () => {};
        store.add(duplicate);
        store.add(other);
        store.add(duplicate, false, true);
        const records = [...store.getAll()];
        NodeAssert.strictEqual(store.removeByPlainListener(duplicate), records[2]);
        NodeAssert.deepStrictEqual(store.getAll(), [records[0], records[1]]);
        NodeAssert.strictEqual(store.removeByPlainListener(duplicate), records[0]);
        NodeAssert.strictEqual(store.count(), 1);
        NodeAssert.strictEqual(store.removeByPlainListener(other), records[1]);
        NodeAssert.strictEqual(store.count(), 0);
    });

    NodeTest.it('B-F-00001: Bound registrations propagate the original callback exception', () => {

        const original = new Error('callback failed');
        const store = new EventStore('data', {});
        store.add(() => { throw original; });
        NodeAssert.throws(() => store.getAll()[0].listener(), error => error === original);
        NodeAssert.strictEqual(store.count(), 1);
    });

    NodeTest.it('B-E-00001: Missing callbacks and legal foreign or removed records are harmless', () => {

        const store = new EventStore('data', {});
        const foreign = new EventStore('other', {});
        const listener = () => {};
        foreign.add(listener);
        NodeAssert.strictEqual(store.removeByPlainListener(listener), undefined);
        NodeAssert.strictEqual(store.removeByWrapper(foreign.getAll()[0]), false);
        store.add(listener);
        const record = store.getAll()[0];
        NodeAssert.strictEqual(store.removeByWrapper(foreign.getAll()[0]), false);
        NodeAssert.strictEqual(store.count(), 1);
        NodeAssert.strictEqual(store.removeByWrapper(record), true);
        NodeAssert.strictEqual(store.removeByWrapper(record), false);
        NodeAssert.strictEqual(store.count(), 0);
    });

    NodeTest.it('W-E-00001: Repeated callbacks retain distinct ordinary and once wrapper identities', () => {

        const store = new EventStore('data', {});
        const listener = () => {};
        store.add(listener);
        store.add(listener, true, true);
        const [once, ordinary] = store.getAll();
        NodeAssert.notStrictEqual(once, ordinary);
        NodeAssert.notStrictEqual(once.listener, ordinary.listener);
        NodeAssert.strictEqual(once.plainListener, ordinary.plainListener);
        NodeAssert.strictEqual(once.once, true);
        NodeAssert.strictEqual(ordinary.once, false);
        NodeAssert.strictEqual(store.removeByWrapper(ordinary), true);
        NodeAssert.deepStrictEqual(store.getAll(), [once]);
    });

    NodeTest.it('B-U-00001: Retains representative event identifiers in wrapped records', () => {

        /**
         * @undocumented
         * Preserve record identity metadata for reserved, empty and symbol event names.
         */
        for (const event of ['', 'data', '__proto__', 'constructor', Symbol('data')]) {

            const store = new EventStore(event, {});
            const listener = () => {};
            store.add(listener);
            NodeAssert.strictEqual(store.getAll()[0].event, event);
            NodeAssert.strictEqual(store.getAll()[0].plainListener, listener);
        }
    });
});
