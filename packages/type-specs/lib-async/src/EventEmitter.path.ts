/**
 * Copyright 2026 Angus.Fenying <fenying@litert.org>
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *   https://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

import * as Lib from '@litert/utils-async/class/EventEmitter';
import * as NodeEvents from 'node:events';
import { expectExactType } from '@litert/utils-test/functions/ExpectExactType';

const symbolEvent: unique symbol = Symbol('custom');

interface IEvents {

    'ready': [id: number, label: string];
    'empty': [];
    'optional': [value?: string];
    'rest': [...values: number[]];
    'error': [error: unknown];
    [symbolEvent]: [enabled: boolean];
}

function noop(): void {

    return;
}

class DerivedEmitter extends Lib.EventEmitter<IEvents> {

    public subscribe(): this {

        return this.on('ready', noop)
            .once('empty', noop)
            .prependListener('optional', noop)
            .prependOnceListener('rest', noop);
    }
}

/**
 * The removed plain-listener alias is unavailable from the EventEmitter entrypoint.
 *
 * @covers @litert/utils-async/class/EventEmitter#EventEmitter
 */
export function caseRemovedPlainListenerType(): void {

    const emitter = new Lib.EventEmitter();
    // @ts-expect-error IPlainEventListener is no longer exported.
    type IRemovedPlainListener = Lib.IPlainEventListener;
    const removed: IRemovedPlainListener = undefined;
    void emitter;
    void removed;
}

/**
 * B-M-00001: Direct and subclass use retain exact tuples, callback types, and chaining.
 *
 * @covers @litert/utils-async/class/EventEmitter#EventEmitter
 * @covers @litert/utils-async/class/EventEmitter#IEventListener
 * @covers @litert/utils-async/class/EventEmitter#IEventNames
 */
export function caseBM00001(): void {

    const emitter = new Lib.EventEmitter<IEvents>();
    const derived = new DerivedEmitter();
    const directChain = emitter.on('ready', noop)
        .once('empty', noop)
        .setMaxListeners(10);
    const derivedChain = derived.subscribe()
        .off('ready', noop)
        .removeListener('empty', noop)
        .removeAllListeners('ready')
        .setMaxListeners(10);

    expectExactType<Lib.EventEmitter<IEvents>, typeof directChain>();
    expectExactType<DerivedEmitter, typeof derivedChain>();

    const readyListener: Lib.IEventListener<IEvents['ready']> = noop;
    const listenerResult = readyListener(1, 'ready');
    expectExactType<void, ReturnType<Lib.IEventListener>>();
    expectExactType<void, typeof listenerResult>();

    emitter.on('ready', (id, label) => {

        expectExactType<number, typeof id>();
        expectExactType<string, typeof label>();
    });

    emitter.on('ready', readyListener);
    emitter.addListener('ready', readyListener);
    emitter.prependListener('ready', readyListener);
    emitter.once('ready', readyListener);
    emitter.prependOnceListener('ready', readyListener);
    emitter.removeListener('ready', readyListener);
    emitter.off('ready', readyListener);
    emitter.removeAllListeners();
    emitter.removeAllListeners('ready');

    const emitted = emitter.emit('ready', 1, 'ready');
    const originalListeners = emitter.listeners('ready');
    const count = emitter.listenerCount('ready', readyListener);
    const names = emitter.eventNames();
    const maximum = emitter.getMaxListeners();
    const nodeWait: Promise<unknown[]> = NodeEvents.once(emitter, 'ready');
    const rawListeners = emitter.rawListeners('ready');

    expectExactType<boolean, typeof emitted>();
    expectExactType<Array<Lib.IEventListener<IEvents['ready']>>, typeof originalListeners>();
    expectExactType<number, typeof count>();
    expectExactType<Array<Lib.IEventNames<IEvents>>, typeof names>();
    expectExactType<number, typeof maximum>();
    expectExactType<Promise<unknown[]>, typeof nodeWait>();
    expectExactType<never, typeof rawListeners>();

}

/**
 * B-E-00001: Symbol and special tuple forms retain exact types.
 *
 * @covers @litert/utils-async/class/EventEmitter#EventEmitter
 */
export function caseBE00001(): void {

    const emitter = new Lib.EventEmitter<IEvents>();
    emitter.on('empty', noop);
    const emptyEmit = emitter.emit('empty');
    emitter.on('optional', noop);
    emitter.emit('optional');
    emitter.emit('optional', 'value');
    emitter.on('rest', noop);
    emitter.emit('rest');
    emitter.emit('rest', 1, 2, 3);
    emitter.emit(symbolEvent, true);
    expectExactType<boolean, typeof emptyEmit>();

}

/**
 * B-M-00002: Named and static once overloads preserve their inferred results.
 *
 * @covers @litert/utils-async/class/EventEmitter#EventEmitter
 * @covers @litert/utils-async/class/EventEmitter#once
 * @covers @litert/utils-async/class/EventEmitter#ICompatibleEventEmitter
 */
export function caseBM00002(): void {

    const emitter = new Lib.EventEmitter<IEvents>();
    const derived = new DerivedEmitter();
    const namedReady = Lib.once(emitter, 'ready');
    const staticReady = Lib.EventEmitter.once(emitter, 'ready');
    const derivedNamedReady = Lib.once(derived, 'ready');
    const derivedStaticReady = Lib.EventEmitter.once(derived, 'ready');
    const namedEmpty = Lib.once(emitter, 'empty');
    const staticEmpty = Lib.EventEmitter.once(emitter, 'empty');
    const namedOptional = Lib.once(emitter, 'optional');
    const staticOptional = Lib.EventEmitter.once(emitter, 'optional');
    const namedRest = Lib.once(emitter, 'rest');
    const staticRest = Lib.EventEmitter.once(emitter, 'rest');
    const namedSymbol = Lib.once(emitter, symbolEvent);
    const staticSymbol = Lib.EventEmitter.once(emitter, symbolEvent);

    expectExactType<Promise<IEvents['ready']>, typeof namedReady>();
    expectExactType<Promise<IEvents['ready']>, typeof staticReady>();
    expectExactType<Promise<IEvents['ready']>, typeof derivedNamedReady>();
    expectExactType<Promise<IEvents['ready']>, typeof derivedStaticReady>();
    expectExactType<Promise<[]>, typeof namedEmpty>();
    expectExactType<Promise<[]>, typeof staticEmpty>();
    expectExactType<Promise<[value?: string]>, typeof namedOptional>();
    expectExactType<Promise<[value?: string]>, typeof staticOptional>();
    expectExactType<Promise<[...values: number[]]>, typeof namedRest>();
    expectExactType<Promise<[...values: number[]]>, typeof staticRest>();
    expectExactType<Promise<IEvents[typeof symbolEvent]>, typeof namedSymbol>();
    expectExactType<Promise<IEvents[typeof symbolEvent]>, typeof staticSymbol>();

    const compatible: Lib.ICompatibleEventEmitter = {
        once(_eventName, _listener): void {

            return;
        },
        removeListener(_eventName, _listener): void {

            return;
        }
    };
    const namedCompatible = Lib.once(compatible, 'external');
    const staticCompatible = Lib.EventEmitter.once(compatible, 'external');
    expectExactType<Promise<unknown[]>, typeof namedCompatible>();
    expectExactType<Promise<unknown[]>, typeof staticCompatible>();

    const target = new EventTarget();
    const namedTarget = Lib.once(target, 'ready');
    const staticTarget = Lib.EventEmitter.once(target, 'ready');
    const namedTargetWithSignal = Lib.once(target, 'ready', { signal: new AbortController().signal });
    const staticTargetWithSignal = Lib.EventEmitter.once(
        target,
        'ready',
        { signal: new AbortController().signal }
    );
    const signalSource = new AbortController().signal;
    const namedAbortEvent = Lib.once(signalSource, 'abort');
    const staticAbortEvent = Lib.EventEmitter.once(signalSource, 'abort');
    const namedReadyWithSignal = Lib.once(emitter, 'ready', { signal: new AbortController().signal });
    const staticReadyWithSignal = Lib.EventEmitter.once(
        emitter,
        'ready',
        { signal: new AbortController().signal }
    );

    expectExactType<Promise<[Event]>, typeof namedTarget>();
    expectExactType<Promise<[Event]>, typeof staticTarget>();
    expectExactType<Promise<[Event]>, typeof namedTargetWithSignal>();
    expectExactType<Promise<[Event]>, typeof staticTargetWithSignal>();
    expectExactType<Promise<[Event]>, typeof namedAbortEvent>();
    expectExactType<Promise<[Event]>, typeof staticAbortEvent>();
    expectExactType<Promise<IEvents['ready']>, typeof namedReadyWithSignal>();
    expectExactType<Promise<IEvents['ready']>, typeof staticReadyWithSignal>();

}

/**
 * B-F-00001: Invalid event declarations and callback shapes remain rejected.
 *
 * @covers @litert/utils-async/class/EventEmitter#EventEmitter
 * @covers @litert/utils-async/class/EventEmitter#once
 */
export function caseBF00001(): void {

    const emitter = new Lib.EventEmitter<IEvents>();
    const derived = new DerivedEmitter();
    const target = new EventTarget();
    /** Unknown event registrations are rejected. */
    // @ts-expect-error Unknown event registrations are rejected.
    emitter.on('unknown', noop);

    /** The callback parameter must accept the numeric first argument. */
    // @ts-expect-error The callback parameter must accept the numeric first argument.
    emitter.on('ready', (id: string) => {

        void id;
    });

    /** The ready event requires a number and a string. */
    // @ts-expect-error The ready event requires a number and a string.
    emitter.emit('ready', 1);

    /** Derived emitters retain the required event arguments. */
    // @ts-expect-error Derived emitters retain the required event arguments.
    derived.emit('ready', 1);

    /** Named typed waits reject unknown event names. */
    // @ts-expect-error Named typed waits reject unknown event names.
    Lib.once(emitter, 'unknown');

    /** Static typed waits reject unknown event names. */
    // @ts-expect-error Static typed waits reject unknown event names.
    Lib.EventEmitter.once(emitter, 'unknown');

    /** EventTarget event names must be strings. */
    // @ts-expect-error EventTarget event names must be strings.
    Lib.once(target, symbolEvent);

    /** Static EventTarget event names must be strings. */
    // @ts-expect-error Static EventTarget event names must be strings.
    Lib.EventEmitter.once(target, symbolEvent);

}

/**
 * B-F-00002: The compatibility placeholder is present and capture options stay absent.
 *
 * @covers @litert/utils-async/class/EventEmitter#EventEmitter
 */
export function caseBF00002(): void {

    const emitter = new Lib.EventEmitter<IEvents>();
    const derived = new DerivedEmitter();
    expectExactType<never, ReturnType<typeof emitter.rawListeners>>();
    expectExactType<never, ReturnType<typeof derived.rawListeners>>();

    /** Constructor captureRejections options were removed. */
    // @ts-expect-error Constructor captureRejections options were removed.
    new Lib.EventEmitter<IEvents>({ captureRejections: true });

}

/**
 * B-F-00003: Named and static waits reject invalid signal option values.
 *
 * @covers @litert/utils-async/class/EventEmitter#EventEmitter
 * @covers @litert/utils-async/class/EventEmitter#once
 */
export function caseBF00003(): void {

    const emitter = new Lib.EventEmitter<IEvents>();
    /** signal must be an AbortSignal. */
    // @ts-expect-error signal must be an AbortSignal.
    Lib.once(emitter, 'ready', { signal: {} });

    /** static once also requires an AbortSignal. */
    // @ts-expect-error static once also requires an AbortSignal.
    Lib.EventEmitter.once(emitter, 'ready', { signal: {} });
}

/**
 * Keep every listener registration and removal method returning the concrete emitter type.
 *
 * @covers @litert/utils-async/class/EventEmitter#EventEmitter
 */
export function caseCompleteChaining(): void {

    const emitter = new Lib.EventEmitter<IEvents>();
    const added = emitter.addListener('empty', noop);
    const prepended = emitter.prependListener('empty', noop);
    const oncePrepended = emitter.prependOnceListener('empty', noop);
    const removed = emitter.removeListener('empty', noop);
    const off = emitter.off('empty', noop);
    const cleared = emitter.removeAllListeners();
    expectExactType<Lib.EventEmitter<IEvents>, typeof added>();
    expectExactType<Lib.EventEmitter<IEvents>, typeof prepended>();
    expectExactType<Lib.EventEmitter<IEvents>, typeof oncePrepended>();
    expectExactType<Lib.EventEmitter<IEvents>, typeof removed>();
    expectExactType<Lib.EventEmitter<IEvents>, typeof off>();
    expectExactType<Lib.EventEmitter<IEvents>, typeof cleared>();
    const derived = new DerivedEmitter();
    const derivedAdded = derived.addListener('empty', noop);
    const derivedOff = derived.off('empty', noop);
    const derivedRemoved = derived.removeListener('empty', noop);
    const derivedCleared = derived.removeAllListeners();
    expectExactType<DerivedEmitter, typeof derivedAdded>();
    expectExactType<DerivedEmitter, typeof derivedOff>();
    expectExactType<DerivedEmitter, typeof derivedRemoved>();
    expectExactType<DerivedEmitter, typeof derivedCleared>();
    const counted = emitter.listenerCount('empty');
    expectExactType<number, typeof counted>();
    // @ts-expect-error Listener limits must be numeric.
    emitter.setMaxListeners('ten');
    // @ts-expect-error Listener enumeration rejects undeclared events.
    emitter.listeners('missing');
    // @ts-expect-error Listener counting rejects undeclared events.
    emitter.listenerCount('missing');
}
