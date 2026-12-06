/* eslint-disable */
import * as NodeTest from 'node:test';
import * as NodeAssert from 'node:assert/strict';
import { EventEmitter } from './EventEmitter.js';
import * as E from './Errors.js';

interface IEvents {

    data: [value: number, label: string];
    ready: [];
    other: [];
    error: [error: unknown];
}

class AppEmitter extends EventEmitter<IEvents> {}

for (const mode of ['direct', 'subclass'] as const) {

    NodeTest.describe(`EventEmitter dispatch (${mode})`, () => {

        function createEmitter(): EventEmitter<IEvents> {

            return mode === 'direct' ? new EventEmitter<IEvents>() : new AppEmitter();
        }

        NodeTest.it('B-M-00001: registration preserves order, this, arguments and chaining', () => {

            const emitter = createEmitter();
            const calls: unknown[] = [];
            function first(this: EventEmitter<IEvents>, value: number, label: string): void {

                calls.push([this, value, label]);
            }
            NodeAssert.equal(emitter.emit('data', 1, 'missing'), false);
            NodeAssert.equal(emitter.on('data', first), emitter);
            NodeAssert.equal(emitter.addListener('data', () => { calls.push('last'); }), emitter);
            NodeAssert.equal(emitter.prependListener('data', () => { calls.push('front'); }), emitter);
            NodeAssert.equal(emitter.emit('data', 7, 'value'), true);
            NodeAssert.deepEqual(calls, ['front', [emitter, 7, 'value'], 'last']);
        });

        NodeTest.it('B-M-00002: once and prependOnceListener retain their positions for one emission', () => {

            const emitter = createEmitter();
            const calls: string[] = [];
            emitter.on('ready', () => { calls.push('ordinary'); });
            NodeAssert.equal(emitter.once('ready', () => { calls.push('once'); }), emitter);
            NodeAssert.equal(emitter.prependOnceListener('ready', () => { calls.push('first'); }), emitter);
            emitter.emit('ready');
            emitter.emit('ready');
            NodeAssert.deepEqual(calls, ['first', 'ordinary', 'once', 'ordinary']);
            NodeAssert.equal(emitter.listenerCount('ready'), 1);
        });

        NodeTest.it('B-M-00003: error listeners receive the original payload unchanged', () => {

            const emitter = createEmitter();
            const payload = { 'reason': 'business failure' };
            const received: unknown[] = [];
            emitter.on('error', error => { received.push(error); });
            NodeAssert.equal(emitter.emit('error', payload), true);
            NodeAssert.equal(received[0], payload);
        });

        NodeTest.it('B-F-00001: synchronous listener exceptions stop dispatch and preserve identity', () => {

            const emitter = createEmitter();
            const failure = new Error('listener failed');
            let reached = false;
            emitter.on('ready', () => { throw failure; });
            emitter.on('ready', () => { reached = true; });
            NodeAssert.throws(() => emitter.emit('ready'), error => error === failure);
            NodeAssert.equal(reached, false);
        });

        NodeTest.it('B-F-00002: unhandled Error payloads are thrown unchanged', () => {

            const emitter = createEmitter();
            const failure = new Error('unhandled');
            NodeAssert.throws(() => emitter.emit('error', failure), error => error === failure);
            NodeAssert.deepEqual(emitter.eventNames(), []);
        });

        NodeTest.it('B-F-00003: non-Error payloads retain their utility context and origin', () => {

            const emitter = createEmitter();
            const payloads = [null, 9, 'failure', Symbol('failure'), Object.create(null)];
            for (const payload of payloads) {

                NodeAssert.throws(() => emitter.emit('error', payload), error => {

                    NodeAssert.ok(error instanceof E.E_UNHANDLED_ERROR_EVENT);
                    NodeAssert.equal(error.context.payload, payload);
                    NodeAssert.equal(error.origin, payload);
                    return true;
                });
            }
        });

        NodeTest.it('B-F-00004: invalid listeners reject before changing registrations', () => {

            const emitter = createEmitter();
            const valid = () => {};
            emitter.on('data', valid);
            const methods = [
                'on', 'addListener', 'prependListener', 'once', 'prependOnceListener', 'removeListener', 'off'
            ] as const;
            for (const method of methods) {

                for (const invalid of [undefined, null, 4, 'callback', {}]) {

                    NodeAssert.throws(() => emitter[method]('data', invalid as never), error => {

                        NodeAssert.ok(error instanceof E.E_INVALID_EVENT_LISTENER);
                        NodeAssert.equal(error.context.event, 'data');
                        NodeAssert.equal(error.context.value, invalid);
                        return true;
                    });
                    NodeAssert.deepEqual(emitter.listeners('data'), [valid]);
                }
            }
        });

        NodeTest.it('B-F-00005: invalid event names reject before changing registrations', () => {

            const emitter = createEmitter();
            const valid = () => {};
            emitter.on('ready', valid);
            for (const invalid of [null, 0, false, {}, []]) {

                const actions = [
                    () => emitter.on(invalid as never, valid),
                    () => emitter.addListener(invalid as never, valid),
                    () => emitter.prependListener(invalid as never, valid),
                    () => emitter.once(invalid as never, valid),
                    () => emitter.prependOnceListener(invalid as never, valid),
                    () => emitter.removeListener(invalid as never, valid),
                    () => emitter.off(invalid as never, valid),
                    () => emitter.removeAllListeners(invalid as never),
                    () => emitter.emit(invalid as never, ...([] as never)),
                    () => emitter.listeners(invalid as never),
                    () => emitter.listenerCount(invalid as never)
                ];
                for (const action of actions) {

                    NodeAssert.throws(action, error => {

                        NodeAssert.ok(error instanceof E.E_INVALID_EVENT_OPTIONS);
                        NodeAssert.equal(error.context.eventName, invalid);
                        return true;
                    });
                    NodeAssert.deepEqual(emitter.eventNames(), ['ready']);
                }
            }
        });

        NodeTest.it('B-E-00001: ordinary listeners use a stable emission snapshot', () => {

            const emitter = createEmitter();
            const calls: string[] = [];
            const second = () => { calls.push('second'); };
            const added = () => { calls.push('added'); };
            emitter.on('ready', () => {

                calls.push('first');
                emitter.off('ready', second);
                emitter.on('ready', added);
            });
            emitter.on('ready', second);
            emitter.emit('ready');
            NodeAssert.deepEqual(calls, ['first', 'second']);
            calls.length = 0;
            emitter.emit('ready');
            NodeAssert.deepEqual(calls, ['first', 'added']);
        });

        NodeTest.it('B-E-00002: removing a pending once registration skips its snapshot callback', () => {

            const emitter = createEmitter();
            const calls: string[] = [];
            const pending = () => { calls.push('once'); };
            emitter.on('ready', () => {

                calls.push('ordinary');
                emitter.removeListener('ready', pending);
            });
            emitter.once('ready', pending);
            emitter.emit('ready');
            NodeAssert.deepEqual(calls, ['ordinary']);
            NodeAssert.equal(emitter.listenerCount('ready', pending), 0);
        });

        NodeTest.it('B-E-00003: recursive emits consume once registrations before invocation', () => {

            const emitter = createEmitter();
            const calls: string[] = [];
            emitter.once('ready', () => {

                calls.push('once');
                NodeAssert.equal(emitter.listenerCount('ready'), 1);
                emitter.emit('ready');
            });
            emitter.on('ready', () => { calls.push('ordinary'); });
            emitter.emit('ready');
            NodeAssert.deepEqual(calls, ['once', 'ordinary', 'ordinary']);
        });

        NodeTest.it('B-E-00004: additions during a single-listener emission wait for the next emission', () => {

            const emitter = createEmitter();
            const calls: string[] = [];
            emitter.on('ready', () => {

                calls.push('first');
                emitter.on('ready', () => { calls.push('added'); });
            });
            emitter.emit('ready');
            NodeAssert.deepEqual(calls, ['first']);
            emitter.emit('ready');
            NodeAssert.deepEqual(calls, ['first', 'first', 'added']);
        });

        NodeTest.it('B-E-00005: return values are ignored without inspecting then properties', () => {

            const emitter = createEmitter();
            const calls: string[] = [];
            emitter.on('ready', () => {

                calls.push('sentinel');
                return Object.defineProperty({}, 'then', {
                    'get': () => { throw new Error('listener return value must not be inspected'); }
                });
            });
            emitter.on('ready', () => { calls.push('ordinary'); });
            NodeAssert.equal(emitter.emit('ready'), true);
            NodeAssert.deepEqual(calls, ['sentinel', 'ordinary']);
        });

        NodeTest.it('B-F-00006: rawListeners remains an explicit compatibility placeholder', () => {

            const emitter = createEmitter();
            NodeAssert.throws(
                () => emitter.rawListeners('ready'),
                { 'name': 'Error', 'message': 'Not implemented' }
            );
        });
    });
}
