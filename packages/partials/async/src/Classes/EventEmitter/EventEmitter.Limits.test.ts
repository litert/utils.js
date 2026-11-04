/* eslint-disable */
import * as NodeTest from 'node:test';
import * as NodeAssert from 'node:assert/strict';
import { EventEmitter } from './EventEmitter.js';
import * as E from './Errors.js';

const EVENT = Symbol('limited');
interface IEvents {

    alpha: [];
    beta: [];
    '': [];
    [EVENT]: [];
}

class AppEmitter extends EventEmitter<IEvents> {}

for (const mode of ['direct', 'subclass'] as const) {

    NodeTest.describe(`EventEmitter listener limits (${mode})`, () => {

        function createEmitter(): EventEmitter<IEvents> {

            return mode === 'direct' ? new EventEmitter<IEvents>() : new AppEmitter();
        }

        NodeTest.it('B-M-00001: defaults remain live until an instance is explicitly configured', ctx => {

            const original = EventEmitter.defaultMaxListeners;
            ctx.after(() => { EventEmitter.defaultMaxListeners = original; });
            const followsDefault = createEmitter();
            const configured = createEmitter();
            const other = createEmitter();
            EventEmitter.defaultMaxListeners = 3;
            NodeAssert.equal(followsDefault.getMaxListeners(), 3);
            NodeAssert.equal(configured.getMaxListeners(), 3);
            NodeAssert.equal(configured.setMaxListeners(7), configured);
            AppEmitter.defaultMaxListeners = 4;
            NodeAssert.equal(EventEmitter.defaultMaxListeners, 4);
            NodeAssert.equal(followsDefault.getMaxListeners(), 4);
            NodeAssert.equal(other.getMaxListeners(), 4);
            NodeAssert.equal(configured.getMaxListeners(), 7);
            other.setMaxListeners(0);
            EventEmitter.defaultMaxListeners = Infinity;
            NodeAssert.equal(followsDefault.getMaxListeners(), Infinity);
            NodeAssert.equal(other.getMaxListeners(), 0);
            NodeAssert.equal(configured.getMaxListeners(), 7);
            NodeAssert.equal(createEmitter().getMaxListeners(), Infinity);
        });

        NodeTest.it('B-M-00002: excess registrations warn once and preserve every callback', ctx => {

            const emitter = createEmitter().setMaxListeners(1);
            const warnings: unknown[] = [];
            ctx.mock.method(console, 'warn', (warning: unknown) => { warnings.push(warning); });
            const callback = () => {};
            emitter.on('alpha', callback);
            NodeAssert.equal(warnings.length, 0);
            emitter.once('alpha', callback).prependListener('alpha', callback);
            NodeAssert.equal(warnings.length, 1);
            NodeAssert.equal(emitter.listenerCount('alpha'), 3);
            const warning = warnings[0];
            NodeAssert.ok(warning instanceof E.E_MAX_LISTENERS_EXCEEDED);
            NodeAssert.equal(warning.context.emitter, emitter);
            NodeAssert.equal(warning.context.eventName, 'alpha');
            NodeAssert.equal(warning.context.listenerCount, 2);
            NodeAssert.equal(warning.context.maxListeners, 1);
            emitter.removeListener('alpha', callback);
            emitter.on('alpha', callback);
            NodeAssert.equal(warnings.length, 1);
        });

        NodeTest.it('B-M-00003: deleting an event or clearing the registry resets warning state', ctx => {

            const emitter = createEmitter().setMaxListeners(1);
            const warnings: unknown[] = [];
            ctx.mock.method(console, 'warn', (warning: unknown) => { warnings.push(warning); });
            const callback = () => {};
            emitter.on('alpha', callback).on('alpha', callback);
            NodeAssert.equal(warnings.length, 1);
            emitter.removeAllListeners('alpha');
            emitter.on('alpha', callback).on('alpha', callback);
            NodeAssert.equal(warnings.length, 2);
            emitter.removeAllListeners();
            emitter.on('alpha', callback).on('alpha', callback);
            NodeAssert.equal(warnings.length, 3);
        });

        NodeTest.it('B-F-00001: invalid limits preserve the existing instance and default values', ctx => {

            const original = EventEmitter.defaultMaxListeners;
            ctx.after(() => { EventEmitter.defaultMaxListeners = original; });
            EventEmitter.defaultMaxListeners = 2;
            const emitter = createEmitter().setMaxListeners(3);
            const invalidLimits = [-1, -Infinity, 0.5, NaN, Number.MAX_SAFE_INTEGER + 1, '2', null, undefined, {}, 1n];
            for (const invalid of invalidLimits) {

                const actions = [
                    () => emitter.setMaxListeners(invalid as never),
                    () => { EventEmitter.defaultMaxListeners = invalid as never; },
                    () => { AppEmitter.defaultMaxListeners = invalid as never; }
                ];
                for (const action of actions) {

                    NodeAssert.throws(action, error => {

                        NodeAssert.ok(error instanceof E.E_INVALID_MAX_LISTENERS);
                        NodeAssert.equal(error.context.value, invalid);
                        return true;
                    });
                    NodeAssert.equal(emitter.getMaxListeners(), 3);
                    NodeAssert.equal(EventEmitter.defaultMaxListeners, 2);
                }
            }
        });

        NodeTest.it('B-E-00001: zero, Infinity and the maximum safe integer are valid limits', ctx => {

            const original = EventEmitter.defaultMaxListeners;
            ctx.after(() => { EventEmitter.defaultMaxListeners = original; });
            const warnings: unknown[] = [];
            ctx.mock.method(console, 'warn', (warning: unknown) => { warnings.push(warning); });
            for (const limit of [0, Infinity, Number.MAX_SAFE_INTEGER]) {

                EventEmitter.defaultMaxListeners = limit;
                const emitter = createEmitter();
                NodeAssert.equal(emitter.getMaxListeners(), limit);
                NodeAssert.equal(emitter.setMaxListeners(limit), emitter);
                for (let index = 0; index < 12; index++) {

                    emitter.on('alpha', () => {});
                }
                NodeAssert.equal(emitter.listenerCount('alpha'), 12);
            }
            NodeAssert.deepEqual(warnings, []);
        });

        NodeTest.it('B-E-00002: warning state is independent for string, empty and symbol events', ctx => {

            const emitter = createEmitter().setMaxListeners(1);
            const warnings: unknown[] = [];
            ctx.mock.method(console, 'warn', (warning: unknown) => { warnings.push(warning); });
            for (const name of ['alpha', '', EVENT] as const) {

                emitter.on(name, () => {}).on(name, () => {}).on(name, () => {});
            }
            NodeAssert.equal(warnings.length, 3);
            NodeAssert.deepEqual(
                warnings.map(warning => {

                    NodeAssert.ok(warning instanceof E.E_MAX_LISTENERS_EXCEEDED);
                    return warning.context.eventName;
                }),
                ['alpha', '', EVENT]
            );
        });

        NodeTest.it('B-E-00003: removing or consuming the final callback resets warning state', ctx => {

            const emitter = createEmitter().setMaxListeners(1);
            const warnings: unknown[] = [];
            ctx.mock.method(console, 'warn', (warning: unknown) => { warnings.push(warning); });
            const callback = () => {};
            emitter.on('alpha', callback).on('alpha', callback);
            emitter.off('alpha', callback).off('alpha', callback);
            emitter.on('alpha', callback).on('alpha', callback);
            NodeAssert.equal(warnings.length, 2);
            emitter.once('beta', callback).prependOnceListener('beta', callback);
            NodeAssert.equal(warnings.length, 3);
            emitter.emit('beta');
            NodeAssert.equal(emitter.listenerCount('beta'), 0);
            emitter.once('beta', callback).once('beta', callback);
            NodeAssert.equal(warnings.length, 4);
        });
    });
}
