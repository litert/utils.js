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

/* eslint-disable */
import {
    EventEmitter,
    once,
    type ICompatibleEventEmitter,
    type IEventListener,
    type IEventNames
} from './index.js';

const symbolEvent: unique symbol = Symbol('custom');

type IEvents = {

    'ready': [id: number, label: string];
    'empty': [];
    'optional': [value?: string];
    'rest': [...values: number[]];
    'error': [error: unknown];
    [symbolEvent]: [enabled: boolean];
};

type IsAny<T> = 0 extends 1 & T ? true : false;

type IsNever<T> = [T] extends [never] ? true : false;

type ExactEqual<A, B> =
    IsAny<A> extends true
        ? IsAny<B>
        : IsAny<B> extends true
            ? false
            : IsNever<A> extends true
                ? IsNever<B>
                : IsNever<B> extends true
                    ? false
                    : ExactEqualNonSpecial<A, B>;

type ExactEqualNonSpecial<A, B> =
    (
        <T>() => T extends A ? 1 : 2
    ) extends (
        <T>() => T extends B ? 1 : 2
    )
        ? (
            <T>() => T extends B ? 1 : 2
        ) extends (
            <T>() => T extends A ? 1 : 2
        )
            ? true
            : false
        : false;

function assertExact<T extends true>(): T {

    return true as T;
}

function noop(): void {

    return;
}

class DerivedEmitter extends EventEmitter<IEvents> {

    public subscribe(): this {

        return this.on('ready', noop)
            .once('empty', noop)
            .prependListener('optional', noop)
            .prependOnceListener('rest', noop);
    }
}

// @ts-expect-error IPlainEventListener is no longer exported.
export type IRemovedPlainListener = import('./index.js').IPlainEventListener;

/**
 * Compile-only public API assertions. This function is intentionally not called.
 */
export function assertOncePublicTypes(): void {

    // B-M-00001: Direct and subclass use retain exact tuples, callback types, and chaining.
    const emitter = new EventEmitter<IEvents>();
    const derived = new DerivedEmitter();
    const directChain = emitter.on('ready', noop)
        .once('empty', noop)
        .setMaxListeners(10);
    const derivedChain = derived.subscribe()
        .off('ready', noop)
        .removeListener('empty', noop)
        .removeAllListeners('ready')
        .setMaxListeners(10);

    assertExact<ExactEqual<typeof directChain, EventEmitter<IEvents>>>();
    assertExact<ExactEqual<typeof derivedChain, DerivedEmitter>>();

    const readyListener: IEventListener<IEvents['ready']> = noop;
    const listenerResult = readyListener(1, 'ready');
    assertExact<ExactEqual<ReturnType<IEventListener>, void>>();
    assertExact<ExactEqual<typeof listenerResult, void>>();

    emitter.on('ready', (id, label) => {

        assertExact<ExactEqual<typeof id, number>>();
        assertExact<ExactEqual<typeof label, string>>();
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

    assertExact<ExactEqual<typeof emitted, boolean>>();
    assertExact<ExactEqual<typeof originalListeners, Array<IEventListener<IEvents['ready']>>>>();
    assertExact<ExactEqual<typeof count, number>>();
    assertExact<ExactEqual<typeof names, Array<IEventNames<IEvents>>>>();
    assertExact<ExactEqual<typeof maximum, number>>();

    // B-E-00001: Symbol and special tuple forms retain exact types.
    emitter.on('empty', noop);
    const emptyEmit = emitter.emit('empty');
    emitter.on('optional', noop);
    emitter.emit('optional');
    emitter.emit('optional', 'value');
    emitter.on('rest', noop);
    emitter.emit('rest');
    emitter.emit('rest', 1, 2, 3);
    emitter.emit(symbolEvent, true);
    assertExact<ExactEqual<typeof emptyEmit, boolean>>();

    // B-M-00002: Named and static once overloads preserve their inferred results.
    const namedReady = once(emitter, 'ready');
    const staticReady = EventEmitter.once(emitter, 'ready');
    const derivedNamedReady = once(derived, 'ready');
    const derivedStaticReady = EventEmitter.once(derived, 'ready');
    const namedEmpty = once(emitter, 'empty');
    const staticEmpty = EventEmitter.once(emitter, 'empty');
    const namedOptional = once(emitter, 'optional');
    const staticOptional = EventEmitter.once(emitter, 'optional');
    const namedRest = once(emitter, 'rest');
    const staticRest = EventEmitter.once(emitter, 'rest');
    const namedSymbol = once(emitter, symbolEvent);
    const staticSymbol = EventEmitter.once(emitter, symbolEvent);

    assertExact<ExactEqual<typeof namedReady, Promise<IEvents['ready']>>>();
    assertExact<ExactEqual<typeof staticReady, Promise<IEvents['ready']>>>();
    assertExact<ExactEqual<typeof derivedNamedReady, Promise<IEvents['ready']>>>();
    assertExact<ExactEqual<typeof derivedStaticReady, Promise<IEvents['ready']>>>();
    assertExact<ExactEqual<typeof namedEmpty, Promise<[]>>>();
    assertExact<ExactEqual<typeof staticEmpty, Promise<[]>>>();
    assertExact<ExactEqual<typeof namedOptional, Promise<[value?: string]>>>();
    assertExact<ExactEqual<typeof staticOptional, Promise<[value?: string]>>>();
    assertExact<ExactEqual<typeof namedRest, Promise<[...values: number[]]>>>();
    assertExact<ExactEqual<typeof staticRest, Promise<[...values: number[]]>>>();
    assertExact<ExactEqual<typeof namedSymbol, Promise<IEvents[typeof symbolEvent]>>>();
    assertExact<ExactEqual<typeof staticSymbol, Promise<IEvents[typeof symbolEvent]>>>();

    const compatible: ICompatibleEventEmitter = {
        once(_eventName, _listener): void {

            return;
        },
        removeListener(_eventName, _listener): void {

            return;
        }
    };
    const namedCompatible = once(compatible, 'external');
    const staticCompatible = EventEmitter.once(compatible, 'external');
    assertExact<ExactEqual<typeof namedCompatible, Promise<unknown[]>>>();
    assertExact<ExactEqual<typeof staticCompatible, Promise<unknown[]>>>();

    const target = new EventTarget();
    const namedTarget = once(target, 'ready');
    const staticTarget = EventEmitter.once(target, 'ready');
    const namedTargetWithSignal = once(target, 'ready', { signal: new AbortController().signal });
    const staticTargetWithSignal = EventEmitter.once(
        target,
        'ready',
        { signal: new AbortController().signal }
    );
    const signalSource = new AbortController().signal;
    const namedAbortEvent = once(signalSource, 'abort');
    const staticAbortEvent = EventEmitter.once(signalSource, 'abort');
    const namedReadyWithSignal = once(emitter, 'ready', { signal: new AbortController().signal });
    const staticReadyWithSignal = EventEmitter.once(
        emitter,
        'ready',
        { signal: new AbortController().signal }
    );

    assertExact<ExactEqual<typeof namedTarget, Promise<[Event]>>>();
    assertExact<ExactEqual<typeof staticTarget, Promise<[Event]>>>();
    assertExact<ExactEqual<typeof namedTargetWithSignal, Promise<[Event]>>>();
    assertExact<ExactEqual<typeof staticTargetWithSignal, Promise<[Event]>>>();
    assertExact<ExactEqual<typeof namedAbortEvent, Promise<[Event]>>>();
    assertExact<ExactEqual<typeof staticAbortEvent, Promise<[Event]>>>();
    assertExact<ExactEqual<typeof namedReadyWithSignal, Promise<IEvents['ready']>>>();
    assertExact<ExactEqual<typeof staticReadyWithSignal, Promise<IEvents['ready']>>>();

    // B-F-00001: Invalid event declarations and callback shapes remain rejected.
    // @ts-expect-error Unknown event registrations are rejected.
    emitter.on('unknown', noop);

    // @ts-expect-error The callback parameter must accept the numeric first argument.
    emitter.on('ready', (id: string) => {

        void id;
    });

    // @ts-expect-error The ready event requires a number and a string.
    emitter.emit('ready', 1);

    // @ts-expect-error Derived emitters retain the required event arguments.
    derived.emit('ready', 1);

    // @ts-expect-error Named typed waits reject unknown event names.
    once(emitter, 'unknown');

    // @ts-expect-error Static typed waits reject unknown event names.
    EventEmitter.once(emitter, 'unknown');

    // @ts-expect-error EventTarget event names must be strings.
    once(target, symbolEvent);

    // @ts-expect-error Static EventTarget event names must be strings.
    EventEmitter.once(target, symbolEvent);

    // B-F-00002: Removed raw-listener APIs and capture options stay absent.
    // @ts-expect-error rawListeners was removed from EventEmitter.
    emitter.rawListeners('ready');

    // @ts-expect-error rawListeners was removed from subclasses too.
    derived.rawListeners('ready');

    // @ts-expect-error Constructor captureRejections options were removed.
    new EventEmitter<IEvents>({ captureRejections: true });

    // B-F-00003: Named and static waits reject invalid signal option values.
    // @ts-expect-error signal must be an AbortSignal.
    once(emitter, 'ready', { signal: {} });

    // @ts-expect-error static once also requires an AbortSignal.
    EventEmitter.once(emitter, 'ready', { signal: {} });
}
