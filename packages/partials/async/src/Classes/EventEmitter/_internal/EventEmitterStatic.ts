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

/* eslint-disable @typescript-eslint/no-extraneous-class */

import type * as tL from '../Typings.js';
import { once } from '../Fn.Once.js';
import { EmitterStore } from './EmitterStore.js';

/**
 * Provides shared static settings and helpers for the public emitter.
 *
 * @internal
 */
export class EventEmitterStatic {

    /**
     * Waits for one event from a typed emitter and preserves its argument tuple.
     *
     * Register the wait before emitting the event. Waiting for error resolves with its
     * arguments; while waiting for another event, error rejects with its payload. Only
     * this wait's listeners are removed when it settles. Registration and cleanup failures
     * reject with the original failure. Cancellation rejects with E_ABORTED, preserving
     * signal.reason as the error origin.
     *
     * @param emitter The typed event source.
     * @param eventName The event to wait for.
     * @param options Optional cancellation settings.
     * @returns A Promise resolving to the event's argument tuple.
     *
     * @throws E_INVALID_EVENT_OPTIONS or E_INVALID_EVENT_SOURCE as Promise rejection.
     * @throws E_ABORTED as Promise rejection when the signal is aborted.
     */
    public static once<
        T extends Record<keyof T, unknown[]>,
        TEv extends tL.IEventNames<T>
    >(
        emitter: tL.IEventEmitter<T>,
        eventName: TEv,
        options?: tL.IEventOnceOptions,
    ): Promise<tL.IEventArgs<T, TEv>>;

    /**
     * Waits for one event from a structurally compatible external emitter.
     *
     * The source must provide once and removeListener methods. Register the wait before
     * emitting. Waiting for error resolves with its arguments; while waiting for another
     * event, error rejects with its payload. Cancellation rejects with E_ABORTED. Only
     * this wait's listeners are removed when it settles; source failures reject unchanged.
     *
     * @param emitter A structurally compatible event source.
     * @param eventName The event to wait for.
     * @param options Optional cancellation settings.
     * @returns A Promise resolving to the event's arguments without tuple inference.
     *
     * @throws E_INVALID_EVENT_OPTIONS or E_INVALID_EVENT_SOURCE as Promise rejection.
     * @throws E_ABORTED as Promise rejection when the signal is aborted.
     */
    public static once<TEmitter extends tL.ICompatibleEventEmitter>(
        emitter: TEmitter extends tL.IEventEmitter<infer _T> ? never : TEmitter,
        eventName: tL.IEventName,
        options?: tL.IEventOnceOptions,
    ): Promise<unknown[]>;

    /**
     * Waits for one event dispatched by an EventTarget.
     *
     * Register the wait before dispatching the event. The source event resolves
     * the wait with a one-item tuple; options.signal can cancel it independently.
     *
     * @param emitter The event target.
     * @param eventName The string event type to wait for.
     * @param options Optional cancellation settings.
     * @returns A Promise resolving to a tuple containing the Event.
     *
     * @throws E_INVALID_EVENT_OPTIONS or E_INVALID_EVENT_SOURCE as Promise rejection.
     * @throws E_ABORTED as Promise rejection when the signal is aborted.
     */
    public static once(
        emitter: EventTarget,
        eventName: string,
        options?: tL.IEventOnceOptions,
    ): Promise<[Event]>;

    public static once(
        emitter: tL.ICompatibleEventEmitter | EventTarget,
        eventName: tL.IEventName,
        options?: tL.IEventOnceOptions,
    ): Promise<unknown[]> {

        return once(emitter as tL.ICompatibleEventEmitter, eventName, options);
    }

    /**
     * The shared soft listener limit for instances without a local setting.
     * Changing the default affects existing instances without a local setting.
     * Zero and Infinity disable warnings; other accepted values are non-negative
     * safe integers. Exceeding the limit does not prevent listener registration.
     *
     * @default 10
     * @returns The current default listener limit.
     */
    public static get defaultMaxListeners(): number {

        return EmitterStore.defaultMaxListeners;
    }

    /**
     * Sets the shared soft listener limit for instances without a local setting.
     * The new default also affects existing instances without a local setting.
     * Zero and Infinity disable warnings; other accepted values are non-negative
     * safe integers. Exceeding the limit does not prevent listener registration.
     *
     * @param v The new default listener limit.
     * @throws E_INVALID_MAX_LISTENERS when the limit is not a non-negative safe integer or Infinity.
     */
    public static set defaultMaxListeners(v: number) {

        EmitterStore.defaultMaxListeners = v;
    }
}
