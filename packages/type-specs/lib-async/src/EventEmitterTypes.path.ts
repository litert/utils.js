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
import { expectExactType } from '@litert/utils-test/functions/ExpectExactType';

/**
 * Event tuple aliases, options, interface and public error constructors retain their types.
 *
 * @covers @litert/utils-async/class/EventEmitter#IEventName
 * @covers @litert/utils-async/class/EventEmitter#IEventMap
 * @covers @litert/utils-async/class/EventEmitter#IEventArgs
 * @covers @litert/utils-async/class/EventEmitter#IEventEmitter
 * @covers @litert/utils-async/class/EventEmitter#IEventEmitterEvents
 * @covers @litert/utils-async/class/EventEmitter#IEventOnceOptions
 * @covers @litert/utils-async/class/EventEmitter#E_INVALID_EVENT_LISTENER
 * @covers @litert/utils-async/class/EventEmitter#E_INVALID_MAX_LISTENERS
 * @covers @litert/utils-async/class/EventEmitter#E_INVALID_EVENT_OPTIONS
 * @covers @litert/utils-async/class/EventEmitter#E_INVALID_EVENT_SOURCE
 * @covers @litert/utils-async/class/EventEmitter#E_UNHANDLED_ERROR_EVENT
 * @covers @litert/utils-async/class/EventEmitter#E_MAX_LISTENERS_EXCEEDED
 * @covers @litert/utils-async/class/EventEmitter#E_ABORTED
 */
export function caseEventEmitterTypes(): void {

    interface IEvents {
        ready: [id: number];
    }
    expectExactType<string | symbol, Lib.IEventName>();
    expectExactType<Record<string | symbol, unknown[]>, Lib.IEventMap>();
    expectExactType<[id: number], Lib.IEventArgs<IEvents, 'ready'>>();
    expectExactType<[error: unknown], Lib.IEventArgs<IEvents, 'error'>>();
    const emitter: Lib.IEventEmitter<IEvents> = new Lib.EventEmitter<IEvents>();
    const emitted = emitter.emit('ready', 1);
    expectExactType<boolean, typeof emitted>();
    const options: Lib.IEventOnceOptions = { signal: new AbortController().signal };
    const builtIn: Lib.IEventEmitterEvents['error'] = [new Error()];
    const errors: Error[] = [
        new Lib.E_INVALID_EVENT_LISTENER(), new Lib.E_INVALID_MAX_LISTENERS(),
        new Lib.E_INVALID_EVENT_OPTIONS(), new Lib.E_INVALID_EVENT_SOURCE(),
        new Lib.E_UNHANDLED_ERROR_EVENT(), new Lib.E_MAX_LISTENERS_EXCEEDED(),
        new Lib.E_ABORTED(),
    ];
    void options;
    void builtIn;
    void errors;
    // @ts-expect-error Event arguments must match the declared tuple.
    emitter.emit('ready', 'wrong');
}

/**
 * The shared default listener limit is a writable number.
 *
 * @covers @litert/utils-async/class/EventEmitter#EventEmitter
 */
export function caseDefaultMaxListeners(): void {

    const limit = Lib.EventEmitter.defaultMaxListeners;
    expectExactType<number, typeof limit>();
    Lib.EventEmitter.defaultMaxListeners = 10;
    // @ts-expect-error The listener limit is numeric.
    Lib.EventEmitter.defaultMaxListeners = 'ten';
}

type IGenericListener = (...args: unknown[]) => void;
type ITypedListener = (id: number) => void;
type IMetadata = [eventName: string | symbol, listener: (...args: never[]) => void];
interface IOnceOptions {

    signal?: AbortSignal;
}
interface IExtraEvents {

    ready: [id: number];
    error: [problem: string];
    // eslint-disable-next-line @typescript-eslint/naming-convention -- Numeric fixture keys verify valid-event-name exclusion.
    1: [numeric: number];
}
interface IBadEvents {

    ready: string;
}

/**
 * Keep default event maps, listener tuples and metadata payloads while rejecting invalid event declarations.
 *
 * @covers @litert/utils-async/class/EventEmitter#EventEmitter
 * @covers @litert/utils-async/class/EventEmitter#IEventEmitter
 * @covers @litert/utils-async/class/EventEmitter#IEventListener
 * @covers @litert/utils-async/class/EventEmitter#IEventNames
 * @covers @litert/utils-async/class/EventEmitter#IEventArgs
 * @covers @litert/utils-async/class/EventEmitter#IEventEmitterEvents
 * @covers @litert/utils-async/class/EventEmitter#IEventOnceOptions
 */
export function caseDefaultEventContracts(): void {

    const defaultEmitter = new Lib.EventEmitter();
    const emitted = defaultEmitter.emit('custom', 1, 'label');
    const names = defaultEmitter.eventNames();
    expectExactType<boolean, typeof emitted>();
    expectExactType<Array<string | symbol>, typeof names>();
    expectExactType<IGenericListener, Lib.IEventListener>();
    expectExactType<ITypedListener, Lib.IEventListener<[id: number]>>();
    expectExactType<'ready' | 'error' | 'newListener' | 'removeListener', Lib.IEventNames<IExtraEvents>>();
    expectExactType<[problem: string], Lib.IEventArgs<IExtraEvents, 'error'>>();
    expectExactType<IMetadata, Lib.IEventEmitterEvents['newListener']>();
    expectExactType<IMetadata, Lib.IEventEmitterEvents['removeListener']>();
    expectExactType<IOnceOptions, Lib.IEventOnceOptions>();
    const defaultInterface: Lib.IEventEmitter = defaultEmitter;
    void defaultInterface;
    // @ts-expect-error Listener arguments must be represented as tuples or arrays.
    const invalidListener: Lib.IEventListener<number> = () => {};
    // @ts-expect-error Event-map values must be argument tuples or arrays.
    new Lib.EventEmitter<IBadEvents>();
    // @ts-expect-error Numeric event names are excluded.
    defaultEmitter.emit(1);
    void invalidListener;
}

/* eslint-disable @typescript-eslint/no-explicit-any -- Verify the public error dictionary type. */
interface IEventErrorResources {

    readonly context: Record<string | number | symbol, any>;
    readonly origin: unknown;
}

/**
 * Preserve optional constructor context, readonly dictionaries and unknown origins for every event error.
 *
 * @covers @litert/utils-async/class/EventEmitter#E_INVALID_EVENT_LISTENER
 * @covers @litert/utils-async/class/EventEmitter#E_INVALID_MAX_LISTENERS
 * @covers @litert/utils-async/class/EventEmitter#E_INVALID_EVENT_OPTIONS
 * @covers @litert/utils-async/class/EventEmitter#E_INVALID_EVENT_SOURCE
 * @covers @litert/utils-async/class/EventEmitter#E_UNHANDLED_ERROR_EVENT
 * @covers @litert/utils-async/class/EventEmitter#E_MAX_LISTENERS_EXCEEDED
 */
export function caseEventErrorResources(): void {

    expectExactType<IEventErrorResources, Pick<Lib.E_INVALID_EVENT_LISTENER, 'context' | 'origin'>>();
    expectExactType<IEventErrorResources, Pick<Lib.E_INVALID_MAX_LISTENERS, 'context' | 'origin'>>();
    expectExactType<IEventErrorResources, Pick<Lib.E_INVALID_EVENT_OPTIONS, 'context' | 'origin'>>();
    expectExactType<IEventErrorResources, Pick<Lib.E_INVALID_EVENT_SOURCE, 'context' | 'origin'>>();
    expectExactType<IEventErrorResources, Pick<Lib.E_UNHANDLED_ERROR_EVENT, 'context' | 'origin'>>();
    expectExactType<IEventErrorResources, Pick<Lib.E_MAX_LISTENERS_EXCEEDED, 'context' | 'origin'>>();
    new Lib.E_INVALID_EVENT_LISTENER({}, Symbol('origin'));
    new Lib.E_INVALID_MAX_LISTENERS({}, Symbol('origin'));
    new Lib.E_INVALID_EVENT_OPTIONS({}, Symbol('origin'));
    new Lib.E_INVALID_EVENT_SOURCE({}, Symbol('origin'));
    new Lib.E_UNHANDLED_ERROR_EVENT({}, Symbol('origin'));
    new Lib.E_MAX_LISTENERS_EXCEEDED({}, Symbol('origin'));
    // @ts-expect-error Listener error contexts must be dictionaries.
    new Lib.E_INVALID_EVENT_LISTENER('invalid');
    // @ts-expect-error Listener-limit error contexts must be dictionaries.
    new Lib.E_INVALID_MAX_LISTENERS('invalid');
    // @ts-expect-error Event-option error contexts must be dictionaries.
    new Lib.E_INVALID_EVENT_OPTIONS('invalid');
    // @ts-expect-error Event-source error contexts must be dictionaries.
    new Lib.E_INVALID_EVENT_SOURCE('invalid');
    // @ts-expect-error Unhandled-event error contexts must be dictionaries.
    new Lib.E_UNHANDLED_ERROR_EVENT('invalid');
    // @ts-expect-error Excess-listener error contexts must be dictionaries.
    new Lib.E_MAX_LISTENERS_EXCEEDED('invalid');
}
