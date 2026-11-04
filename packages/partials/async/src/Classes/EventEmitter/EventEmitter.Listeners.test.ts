/* eslint-disable */
import * as NodeTest from 'node:test';
import * as NodeAssert from 'node:assert/strict';
import { EventEmitter } from './EventEmitter.js';

const EVENT = Symbol('event');
interface IEvents {

    alpha: [];
    beta: [];
    '': [];
    '__proto__': [];
    constructor: [];
    toString: [];
    [EVENT]: [];
}

class AppEmitter extends EventEmitter<IEvents> {}

for (const mode of ['direct', 'subclass'] as const) {

    NodeTest.describe(`EventEmitter listener lifecycle (${mode})`, () => {

        function createEmitter(): EventEmitter<IEvents> {

            return mode === 'direct' ? new EventEmitter<IEvents>() : new AppEmitter();
        }

        NodeTest.it('B-M-00001: listeners returns original callback copies and counts duplicates', () => {

            const emitter = createEmitter();
            const receivers: unknown[] = [];
            function first(this: unknown): void {

                receivers.push(this);
            }
            const second = () => {};
            emitter.on('alpha', first).once('alpha', second).on('alpha', first);
            const copy = emitter.listeners('alpha');
            NodeAssert.deepEqual(copy, [first, second, first]);
            NodeAssert.notEqual(copy, emitter.listeners('alpha'));
            copy.reverse();
            copy.pop();
            NodeAssert.deepEqual(emitter.listeners('alpha'), [first, second, first]);
            NodeAssert.equal(emitter.listenerCount('alpha'), 3);
            NodeAssert.equal(emitter.listenerCount('alpha', first), 2);
            NodeAssert.equal(emitter.listenerCount('alpha', second), 1);
            NodeAssert.equal(emitter.listenerCount('alpha', () => {}), 0);
            const receiver = {};
            emitter.listeners('alpha')[0].call(receiver);
            NodeAssert.equal(receivers[0], receiver);
            emitter.emit('alpha');
            NodeAssert.equal(receivers[1], emitter);
            NodeAssert.equal(receivers[2], emitter);
            NodeAssert.deepEqual(emitter.listeners('alpha'), [first, first]);
        });

        NodeTest.it('B-M-00002: removeListener and off remove the final matching duplicate', () => {

            const emitter = createEmitter();
            const duplicate = () => {};
            const other = () => {};
            emitter.on('alpha', duplicate).on('alpha', other).once('alpha', duplicate);
            emitter.on('beta', duplicate);
            NodeAssert.equal(emitter.removeListener('alpha', duplicate), emitter);
            NodeAssert.deepEqual(emitter.listeners('alpha'), [duplicate, other]);
            NodeAssert.equal(emitter.off('alpha', duplicate), emitter);
            NodeAssert.deepEqual(emitter.listeners('alpha'), [other]);
            NodeAssert.deepEqual(emitter.listeners('beta'), [duplicate]);
        });

        NodeTest.it('B-M-00003: newListener exposes original identity before addition and supports insertion', () => {

            const emitter = createEmitter();
            const calls: string[] = [];
            const target = () => { calls.push('target'); };
            const inserted = () => { calls.push('inserted'); };
            const records: unknown[] = [];
            let inserting = false;
            emitter.on('newListener', (eventName, listener) => {

                if (eventName === 'alpha' && listener === target && !inserting) {

                    records.push([listener, emitter.listenerCount('alpha')]);
                    inserting = true;
                    emitter.on('alpha', inserted);
                }
            });
            emitter.once('alpha', target);
            NodeAssert.deepEqual(records, [[target, 0]]);
            NodeAssert.deepEqual(emitter.listeners('alpha'), [inserted, target]);
            emitter.emit('alpha');
            NodeAssert.deepEqual(calls, ['inserted', 'target']);
        });

        NodeTest.it('B-M-00004: removal metadata follows removal and preserves original callback identity', () => {

            const emitter = createEmitter();
            const ordinary = () => {};
            const once = () => {};
            const records: unknown[] = [];
            emitter.on('removeListener', (eventName, listener) => {

                records.push([eventName, listener, emitter.listenerCount('alpha')]);
            });
            emitter.on('alpha', ordinary).once('alpha', once);
            emitter.removeListener('alpha', ordinary);
            emitter.emit('alpha');
            NodeAssert.deepEqual(records, [['alpha', ordinary, 1], ['alpha', once, 0]]);
        });

        NodeTest.it('B-M-00005: removeAllListeners(event) preserves other events without metadata', () => {

            const emitter = createEmitter();
            const listener = () => {};
            emitter.on('alpha', listener).once('alpha', listener).on('beta', listener);
            NodeAssert.equal(emitter.removeAllListeners('alpha'), emitter);
            NodeAssert.deepEqual(emitter.listeners('alpha'), []);
            NodeAssert.equal(emitter.emit('alpha'), false);
            NodeAssert.deepEqual(emitter.listeners('beta'), [listener]);
        });

        NodeTest.it('B-M-00006: removing every event leaves a reusable registry', () => {

            const emitter = createEmitter();
            emitter.on('alpha', () => {}).once('beta', () => {}).on(EVENT, () => {});
            NodeAssert.equal(emitter.removeAllListeners(), emitter);
            NodeAssert.deepEqual(emitter.eventNames(), []);
            emitter.on('__proto__', () => {}).once('constructor', () => {});
            NodeAssert.equal(emitter.emit('__proto__'), true);
            NodeAssert.equal(emitter.emit('constructor'), true);
            NodeAssert.deepEqual(emitter.eventNames(), ['__proto__']);
        });

        NodeTest.it('B-E-00001: empty, symbol and special property event names remain independent', () => {

            const emitter = createEmitter();
            const names = ['', '__proto__', 'constructor', 'toString', EVENT] as const;
            const calls: unknown[] = [];
            for (const eventName of names) {

                emitter.on(eventName, () => { calls.push(eventName); });
            }
            NodeAssert.deepEqual(emitter.eventNames(), names);
            for (const eventName of names) {

                NodeAssert.equal(emitter.emit(eventName), true);
                NodeAssert.equal(emitter.listenerCount(eventName), 1);
            }
            NodeAssert.deepEqual(calls, names);
            emitter.removeAllListeners('');
            NodeAssert.equal(emitter.emit(''), false);
            NodeAssert.equal(emitter.listenerCount(EVENT), 1);
        });

        NodeTest.it('B-E-00002: absent reads and removals do not create visible events', () => {

            const emitter = createEmitter();
            const first = emitter.listeners('alpha');
            const second = emitter.listeners('alpha');
            NodeAssert.equal(first.length, 0);
            NodeAssert.notEqual(first, second);
            first.push(() => {});
            NodeAssert.equal(emitter.listenerCount('alpha'), 0);
            NodeAssert.equal(emitter.emit('alpha'), false);
            NodeAssert.equal(emitter.removeListener('alpha', () => {}), emitter);
            NodeAssert.equal(emitter.off('beta', () => {}), emitter);
            NodeAssert.equal(emitter.removeAllListeners(EVENT), emitter);
            NodeAssert.deepEqual(emitter.eventNames(), []);
        });

        NodeTest.it('B-E-00003: eventNames returns a copy with string keys before symbols', () => {

            const emitter = createEmitter();
            emitter.on(EVENT, () => {}).on('beta', () => {}).on('alpha', () => {});
            const names = emitter.eventNames();
            NodeAssert.deepEqual(names, ['beta', 'alpha', EVENT]);
            names.length = 0;
            NodeAssert.deepEqual(emitter.eventNames(), ['beta', 'alpha', EVENT]);
        });

        NodeTest.it('B-E-00004: absent callback removal does not emit metadata', () => {

            const emitter = createEmitter();
            const original = () => {};
            const records: unknown[] = [];
            emitter.on('removeListener', (...args) => { records.push(args); });
            emitter.on('alpha', original);
            emitter.removeListener('alpha', () => {});
            emitter.removeListener('beta', original);
            NodeAssert.deepEqual(records, []);
            NodeAssert.deepEqual(emitter.listeners('alpha'), [original]);
        });

        NodeTest.it('B-E-00005: [BUG] removing an event with metadata deletes listeners in reverse order', () => {

            const emitter = createEmitter();
            const first = () => {};
            const last = () => {};
            const records: unknown[] = [];
            emitter.on('removeListener', (eventName, listener) => {

                records.push([eventName, listener]);
            });
            emitter.on('alpha', first).once('alpha', last);
            emitter.on('beta', first);
            emitter.removeAllListeners('alpha');
            NodeAssert.equal(emitter.listenerCount('alpha'), 0);
            NodeAssert.deepEqual(records, [['alpha', last], ['alpha', first]]);
            NodeAssert.deepEqual(emitter.listeners('beta'), [first]);
        });

        NodeTest.it('B-E-00006: [BUG] global removal reports callbacks and removes metadata listeners last', () => {

            const emitter = createEmitter();
            const first = () => {};
            const last = () => {};
            const records: unknown[] = [];
            emitter.on('removeListener', (eventName, listener) => {

                records.push([eventName, listener]);
                NodeAssert.ok(emitter.eventNames().includes('removeListener'));
            });
            emitter.on('alpha', first).once('alpha', last).on('beta', first);
            emitter.removeAllListeners();
            NodeAssert.deepEqual(emitter.eventNames(), []);
            NodeAssert.deepEqual(records, [['alpha', last], ['alpha', first], ['beta', first]]);
        });

        NodeTest.it('B-E-00007: reentrant ordinary callbacks can remove pending once registrations', () => {

            const emitter = createEmitter();
            const calls: string[] = [];
            let nested = false;
            const once = () => { calls.push('once'); };
            emitter.on('alpha', () => {

                calls.push('ordinary');
                if (!nested) {

                    nested = true;
                    emitter.removeListener('alpha', once);
                    emitter.emit('alpha');
                }
            });
            emitter.once('alpha', once);
            emitter.emit('alpha');
            NodeAssert.deepEqual(calls, ['ordinary', 'ordinary']);
        });

        NodeTest.it('W-E-00001: metadata reentry cannot invoke an already consumed once callback twice', () => {

            const emitter = createEmitter();
            const calls: string[] = [];
            emitter.once('alpha', () => { calls.push('once'); });
            emitter.on('alpha', () => { calls.push('ordinary'); });
            emitter.on('removeListener', eventName => {

                if (eventName === 'alpha') {

                    emitter.emit('alpha');
                }
            });
            emitter.emit('alpha');
            NodeAssert.deepEqual(calls, ['ordinary', 'once', 'ordinary']);
        });
    });
}
