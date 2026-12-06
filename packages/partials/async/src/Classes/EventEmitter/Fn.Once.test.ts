/* eslint-disable */
import * as NodeTest from 'node:test';
import * as NodeAssert from 'node:assert';
import * as NodeEvents from 'node:events';
import {
    E_ABORTED,
    EventEmitter,
    once,
    type ICompatibleEventEmitter,
    type IEventListener
} from './index.js';

interface ITestEvents {

    'ready': [value: number, label: string];
    'error': [error: unknown];
}

type IEventName = string | symbol;

interface IEntry {

    'eventName': IEventName;
    'listener': IEventListener<unknown[]>;
    'once': boolean;
}

class CompatibleEmitter implements ICompatibleEventEmitter {

    private readonly _entries: IEntry[] = [];

    public onRegister?: (eventName: IEventName, listener: IEventListener<unknown[]>) => void;

    public once(eventName: IEventName, listener: IEventListener<unknown[]>): void {

        this._entries.push({ eventName, listener, 'once': true });
        this.onRegister?.(eventName, listener);

    }

    public removeListener(eventName: IEventName, listener: IEventListener<unknown[]>): void {

        const idx = this._entries.findIndex(entry =>
            entry.eventName === eventName && entry.listener === listener
        );

        if (idx >= 0) {

            this._entries.splice(idx, 1);
        }
    }

    public addListener(eventName: IEventName, listener: IEventListener<unknown[]>): void {

        this._entries.push({ eventName, listener, 'once': false });
    }

    public dispatch(eventName: IEventName, ...args: unknown[]): void {

        for (const entry of this._entries.slice()) {

            if (entry.eventName !== eventName || !this._entries.includes(entry)) {

                continue;
            }

            if (entry.once) {

                this._entries.splice(this._entries.indexOf(entry), 1);
            }

            entry.listener(...args);
        }
    }

    public listenerCount(eventName: IEventName): number {

        return this._entries.filter(entry => entry.eventName === eventName).length;
    }

    public clear(): void {

        this._entries.length = 0;
    }
}

class HybridEmitter extends EventEmitter<ITestEvents> {

    public targetSubscriptions: number = 0;

    public addEventListener(): void {

        this.targetSubscriptions++;
    }

    public removeEventListener(): void {

        this.targetSubscriptions++;
    }
}

class TrackingEventTarget extends EventTarget {

    public readonly registrations: string[] = [];

    public readonly removals: string[] = [];

    public override addEventListener(
        type: string,
        callback: EventListenerOrEventListenerObject | null,
        options?: boolean | AddEventListenerOptions
    ): void {

        this.registrations.push(type);
        super.addEventListener(type, callback, options);
    }

    public override removeEventListener(
        type: string,
        callback: EventListenerOrEventListenerObject | null,
        options?: boolean | EventListenerOptions
    ): void {

        this.removals.push(type);
        super.removeEventListener(type, callback, options);
    }
}

NodeTest.describe('Module Async - EventEmitter once', () => {

    // ─── Black-Box: Main Flow ────────────────────────────

    NodeTest.it('B-M-00001: Named typed wait resolves its tuple and cleans its listeners', async () => {

        const emitter = new EventEmitter<ITestEvents>();
        const persistent = (): void => {};
        emitter.on('ready', persistent);

        const wait = once(emitter, 'ready');
        emitter.emit('ready', 42, 'done');

        NodeAssert.deepStrictEqual(await wait, [42, 'done']);
        NodeAssert.strictEqual(emitter.listenerCount('ready'), 1);
        NodeAssert.strictEqual(emitter.listenerCount('error'), 0);
    });

    NodeTest.it('B-M-00002: Static typed wait resolves error event arguments', async () => {

        const emitter = new EventEmitter<ITestEvents>();
        const payload = new Error('payload');
        const wait = EventEmitter.once(emitter, 'error');

        emitter.emit('error', payload);

        NodeAssert.deepStrictEqual(await wait, [payload]);
        NodeAssert.strictEqual(emitter.listenerCount('error'), 0);
    });

    NodeTest.it('B-M-00003: Named compatible wait preserves unrelated callbacks', async () => {

        const emitter = new CompatibleEmitter();
        let persistentCalls = 0;
        emitter.addListener('ready', () => { persistentCalls++; });

        const wait = once(emitter, 'ready');
        emitter.dispatch('ready', 7, 'external');

        NodeAssert.deepStrictEqual(await wait, [7, 'external']);
        NodeAssert.strictEqual(persistentCalls, 1);
        NodeAssert.strictEqual(emitter.listenerCount('ready'), 1);
        NodeAssert.strictEqual(emitter.listenerCount('error'), 0);
    });

    NodeTest.it('B-M-00004: Static compatible wait resolves and cleans its callbacks', async () => {

        const emitter = new CompatibleEmitter();
        const wait = EventEmitter.once(emitter, 'finished');

        emitter.dispatch('finished', true);

        NodeAssert.deepStrictEqual(await wait, [true]);
        NodeAssert.strictEqual(emitter.listenerCount('finished'), 0);
        NodeAssert.strictEqual(emitter.listenerCount('error'), 0);
    });

    NodeTest.it('B-M-00005: Named EventTarget wait resolves once and preserves other listeners', async () => {

        const target = new EventTarget();
        let otherCalls = 0;
        target.addEventListener('ready', () => { otherCalls++; });

        const wait = once(target, 'ready');
        const firstEvent = new Event('ready');
        target.dispatchEvent(firstEvent);
        target.dispatchEvent(new Event('ready'));

        const [event] = await wait;
        NodeAssert.strictEqual(event, firstEvent);
        NodeAssert.strictEqual(otherCalls, 2);
    });

    NodeTest.it('B-M-00006: Static EventTarget error events resolve as ordinary events', async () => {

        const target = new EventTarget();
        const wait = EventEmitter.once(target, 'error');
        const expected = new Event('error');

        target.dispatchEvent(expected);

        NodeAssert.deepStrictEqual(await wait, [expected]);
    });

    NodeTest.it('B-M-00007: AbortSignal can be the source of its abort event', async () => {

        const controller = new AbortController();
        const wait = once(controller.signal, 'abort');

        controller.abort('finished');

        const [event] = await wait;
        NodeAssert.strictEqual(event.type, 'abort');
    });

    NodeTest.it('B-M-00008: Hybrid sources retain emitter semantics for named and static waits', async () => {

        const emitter = new HybridEmitter();
        const namedWait = once(emitter, 'ready');
        emitter.emit('ready', 12, 'named');
        NodeAssert.deepStrictEqual(await namedWait, [12, 'named']);

        const staticWait = EventEmitter.once(emitter, 'ready');
        emitter.emit('ready', 13, 'static');
        NodeAssert.deepStrictEqual(await staticWait, [13, 'static']);

        const failure = new Error('emitter error');
        const rejectedWait = once(emitter, 'ready');
        emitter.emit('error', failure);
        await NodeAssert.rejects(rejectedWait, error => error === failure);
        NodeAssert.strictEqual(emitter.targetSubscriptions, 0);
    });

    NodeTest.it('B-M-00009: Separate options signal cancellation preserves its reason', async () => {

        const emitter = new CompatibleEmitter();
        const controller = new AbortController();
        const reason = new Error('cancelled');
        const wait = once(emitter, 'ready', { signal: controller.signal });

        controller.abort(reason);

        await NodeAssert.rejects(wait, error => {

            if (!(error instanceof E_ABORTED)) {

                return false;
            }

            NodeAssert.strictEqual(error.origin, reason);
            return true;
        });
        NodeAssert.strictEqual(emitter.listenerCount('ready'), 0);
        NodeAssert.strictEqual(emitter.listenerCount('error'), 0);
    });

    NodeTest.it('B-M-00010: External once resolves with the emitted argument list', async () => {

        const emitter = new EventEmitter<ITestEvents>();
        const wait = NodeEvents.once(emitter, 'ready');

        emitter.emit('ready', 7, 'value');

        NodeAssert.deepStrictEqual(await wait, [7, 'value']);
        NodeAssert.strictEqual(emitter.listenerCount('ready'), 0);
        NodeAssert.strictEqual(emitter.listenerCount('error'), 0);
    });

    NodeTest.it('B-M-00011: External once rejects on error and cleans both listeners', async () => {

        const emitter = new EventEmitter<ITestEvents>();
        const failure = new Error('failed');
        const wait = NodeEvents.once(emitter, 'ready');

        emitter.emit('error', failure);

        await NodeAssert.rejects(wait, error => error === failure);
        NodeAssert.strictEqual(emitter.listenerCount('ready'), 0);
        NodeAssert.strictEqual(emitter.listenerCount('error'), 0);
    });

    // ─── Black-Box: Edge Cases ───────────────────────────

    NodeTest.it('B-E-00001: Compatible sources accept empty and symbol event names', async () => {

        const emitter = new CompatibleEmitter();
        const symbolEvent = Symbol('event');
        const emptyWait = once(emitter, '');
        const symbolWait = once(emitter, symbolEvent);

        emitter.dispatch('', 'empty');
        emitter.dispatch(symbolEvent, 'symbol');

        NodeAssert.deepStrictEqual(await emptyWait, ['empty']);
        NodeAssert.deepStrictEqual(await symbolWait, ['symbol']);
    });

    NodeTest.it('B-E-00002: Already-aborted cancellation registers no source listeners', async () => {

        const emitter = new CompatibleEmitter();
        const controller = new AbortController();
        const reason = new Error('already cancelled');
        controller.abort(reason);

        await NodeAssert.rejects(
            once(emitter, 'ready', { signal: controller.signal }),
            error => {

                if (!(error instanceof E_ABORTED)) {

                    return false;
                }

                NodeAssert.strictEqual(error.origin, reason);
                return true;
            }
        );

        NodeAssert.strictEqual(emitter.listenerCount('ready'), 0);
        NodeAssert.strictEqual(emitter.listenerCount('error'), 0);
    });

    NodeTest.it('B-E-00003: EventTarget waits do not replay events dispatched before registration', async () => {

        const target = new EventTarget();
        target.dispatchEvent(new Event('ready'));

        const controller = new AbortController();
        const reason = new Error('stop waiting');
        const wait = once(target, 'ready', { signal: controller.signal });

        controller.abort(reason);

        await NodeAssert.rejects(wait, error => {

            if (!(error instanceof E_ABORTED)) {

                return false;
            }

            NodeAssert.strictEqual(error.origin, reason);
            return true;
        });
    });

    NodeTest.it('B-E-00004: Named and static EventTarget waits treat error as an ordinary event', async () => {

        async function checkWait(isStatic: boolean): Promise<{
            'resolvedWithReadyEvent': boolean;
            'errorListenerCalls': number;
            'registeredEventTypes': string[];
            'removedEventTypes': string[];
        }> {

            const target = new TrackingEventTarget();
            let errorListenerCalls = 0;
            target.addEventListener('error', () => { errorListenerCalls++; });
            target.registrations.length = 0;

            const wait = isStatic
                ? EventEmitter.once(target, 'ready')
                : once(target, 'ready');
            const errorEvent = new Event('error');
            const readyEvent = new Event('ready');

            target.dispatchEvent(errorEvent);
            target.dispatchEvent(readyEvent);

            const result = await wait.then(
                value => ({ 'status': 'resolved' as const, value }),
                error => ({ 'status': 'rejected' as const, error })
            );

            target.dispatchEvent(new Event('error'));
            target.dispatchEvent(new Event('ready'));

            return {
                'resolvedWithReadyEvent': result.status === 'resolved'
                    && result.value.length === 1
                    && result.value[0] === readyEvent,
                'errorListenerCalls': errorListenerCalls,
                'registeredEventTypes': target.registrations,
                'removedEventTypes': target.removals
            };
        }

        NodeAssert.deepStrictEqual(
            [await checkWait(false), await checkWait(true)],
            [
                {
                    'resolvedWithReadyEvent': true,
                    'errorListenerCalls': 2,
                    'registeredEventTypes': ['ready'],
                    'removedEventTypes': ['ready']
                },
                {
                    'resolvedWithReadyEvent': true,
                    'errorListenerCalls': 2,
                    'registeredEventTypes': ['ready'],
                    'removedEventTypes': ['ready']
                }
            ]
        );
    });

    // ─── Black-Box: Failure Flow ─────────────────────────

    NodeTest.it('B-F-00001: Emitter error rejects another event wait with its exact payload', async () => {

        const emitter = new EventEmitter<ITestEvents>();
        const payload = { code: 'failed' };
        const wait = once(emitter, 'ready');

        emitter.emit('error', payload);

        await NodeAssert.rejects(wait, error => error === payload);
        NodeAssert.strictEqual(emitter.listenerCount('ready'), 0);
        NodeAssert.strictEqual(emitter.listenerCount('error'), 0);
    });
});
