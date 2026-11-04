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

import type * as tL from './Typings.js';
import * as eP from '../../Errors.js';
import * as uI from './_internal/Utils.js';
import type { IMaybeVoid } from '@litert/utils-ts-types';

/**
 * Waits for one event from a typed emitter and preserves its argument tuple.
 *
 * Register the wait before emitting. Waiting for error resolves with its arguments; while
 * waiting for another event, error rejects with its original payload.
 *
 * Cancellation rejects with E_ABORTED, preserving signal.reason as its origin. Only this
 * wait's listeners are removed when it settles. Registration and cleanup failures are
 * propagated unchanged.
 *
 * @typeParam T The event map declared by the emitter.
 * @typeParam TEv The event whose arguments are awaited.
 *
 * @param emitter The typed event source.
 * @param eventName The event to wait for.
 * @param options Optional cancellation settings.
 * @returns A Promise resolving to the event's argument tuple.
 *
 * @throws E_INVALID_EVENT_OPTIONS or E_INVALID_EVENT_SOURCE as Promise rejection.
 * @throws E_ABORTED as Promise rejection when the signal is aborted.
 *
 * @example
 * ```ts
 * import { EventEmitter, once } from '@litert/utils-async';
 *
 * interface IEvents { ready: [value: string]; error: [error: Error]; }
 * const emitter = new EventEmitter<IEvents>();
 * const ready = once(emitter, 'ready');
 * emitter.emit('ready', 'started');
 * const [value] = await ready;
 * console.log(value);
 * ```
 */
export function once<
    T extends Record<keyof T, unknown[]>,
    TEv extends tL.IEventNames<T>
>(
    emitter: tL.IEventEmitter<T>,
    eventName: TEv,
    options?: tL.IEventOnceOptions,
): Promise<tL.IEventArgs<T, TEv>>;

/**
 * Waits for one event from a compatible external emitter.
 *
 * The source must provide one-time registration and listener removal methods. Register the
 * wait before emitting. Waiting for error resolves with its arguments; while waiting for
 * another event, error rejects with its original payload.
 *
 * Cancellation rejects with E_ABORTED, preserving signal.reason as its origin. Only this
 * wait's listeners are removed when it settles. Registration and cleanup failures are
 * propagated unchanged.
 *
 * @typeParam TEmitter A structurally compatible event source.
 *
 * @param emitter The external event source.
 * @param eventName The event to wait for.
 * @param options Optional cancellation settings.
 * @returns A Promise resolving to the event's arguments without tuple inference.
 *
 * @throws E_INVALID_EVENT_OPTIONS or E_INVALID_EVENT_SOURCE as Promise rejection.
 * @throws E_ABORTED as Promise rejection when the signal is aborted.
 */
export function once<TEmitter extends tL.ICompatibleEventEmitter>(
    emitter: TEmitter extends tL.IEventEmitter<infer _T> ? never : TEmitter,
    eventName: tL.IEventName,
    options?: tL.IEventOnceOptions,
): Promise<unknown[]>;

/**
 * Waits for one event dispatched by an EventTarget.
 *
 * Register the wait before dispatching the event. The source event resolves the
 * wait with a one-item tuple; options.signal can cancel the wait independently.
 *
 * @param emitter The event target.
 * @param eventName The string event type to wait for.
 * @param options Optional cancellation settings.
 * @returns A Promise resolving to a tuple containing the Event.
 *
 * @throws E_INVALID_EVENT_OPTIONS or E_INVALID_EVENT_SOURCE as Promise rejection.
 * @throws E_ABORTED as Promise rejection when the signal is aborted.
 *
 * @example
 * ```ts
 * import { once } from '@litert/utils-async';
 *
 * const controller = new AbortController();
 * const abortWait = once(controller.signal, 'abort');
 * controller.abort();
 * const [event] = await abortWait;
 * console.log(event.type);
 * ```
 */
export function once(
    emitter: EventTarget,
    eventName: string,
    options?: tL.IEventOnceOptions,
): Promise<[Event]>;

export async function once(
    emitter: tL.ICompatibleEventEmitter | EventTarget,
    eventName: tL.IEventName,
    options: tL.IEventOnceOptions = {},
): Promise<unknown[]> {

    uI.validateEventName(eventName);
    uI.validateOnceOptions(options);

    const strategy = uI.createStrategy(emitter);

    strategy.validateEventName(eventName);

    const signal = uI.prepareAbortSignal(options.signal);

    if (signal?.aborted) {

        throw new eP.E_ABORTED({ 'eventName': eventName, 'emitter': emitter }, signal.reason);
    }

    return new Promise<unknown[]>((resolve, reject) => {

        function cleanup(): void {

            try {
                signal?.removeEventListener('abort', onAbort);
            }
            catch (e) {
                reject(e);
            }

            try {
                strategy.off(eventName, onEvent);
            }
            catch (e) {
                reject(e);
            }

            try {
                if (strategy.hasErrorEvent) {

                    strategy.off('error', onError);
                }
            }
            catch (e) {
                reject(e);
            }
        }

        function onError(error: unknown): void {
            cleanup();
            reject(error);
        }

        function onEvent(...args: unknown[]): void {
            cleanup();
            resolve(args);
        }

        function onAbort(): void {
            cleanup();
            reject(new eP.E_ABORTED({ 'eventName': eventName, 'emitter': emitter }, signal?.reason));
        }

        register(strategy, eventName, onEvent, onError, onAbort, signal);
    });
}

function register(
    strategy: uI.IStrategy,
    eventName: tL.IEventName,
    onEvent: (...args: unknown[]) => void,
    onError: (error: unknown) => void,
    onAbort: () => void,
    signal: IMaybeVoid<AbortSignal>,
): void {

    const actions: Array<Record<'register' | 'unregister', () => void>> = [];

    if (eventName !== 'error' && strategy.hasErrorEvent) {

        actions.push({
            'register': () => { strategy.once('error', onError); },
            'unregister': () => { strategy.off('error', onError); },
        });
    }

    actions.push({
        'register': () => { strategy.once(eventName, onEvent); },
        'unregister': () => { strategy.off(eventName, onEvent); },
    });

    if (signal) {

        actions.push({
            'register': () => { signal.addEventListener('abort', onAbort, { 'once': true }); },
            'unregister': () => { signal.removeEventListener('abort', onAbort); },
        });
    }

    for (let i = 0; i < actions.length; i++) {

        try {

            actions[i].register();
        }
        catch (e) {

            for (let j = 0; j <= i; j++) {
                actions[j].unregister();
            }

            throw e;
        }
    }

    // It sucks if the `addListener` is hooked and triggered the abortion.
    if (signal?.aborted) {

        onAbort();
    }
}
