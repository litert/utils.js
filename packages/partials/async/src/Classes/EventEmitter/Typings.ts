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

/**
 * An event name accepted by an emitter.
 */
export type IEventName = string | symbol;

/**
 * Maps event names to their argument tuples.
 */
export type IEventMap = Record<IEventName, unknown[]>;

/**
 * A synchronous callback invoked when an event is emitted.
 *
 * @typeParam TArgs The arguments passed to the callback.
 */
export type IEventListener<TArgs extends unknown[] = unknown[]> = (...args: TArgs) => void;

/**
 * The built-in events available on every emitter.
 *
 * Custom event collections should extend this interface when declaring their
 * own error payload. Metadata events receive the original listener callback.
 */
export interface IEventEmitterEvents {

    /**
     * Reports an error. An unhandled error event throws its payload when it is
     * an Error, or E_UNHANDLED_ERROR_EVENT otherwise.
     */
    'error': [error: unknown];

    /**
     * Occurs before a listener is added, allowing earlier listeners to be inserted.
     */
    'newListener': [eventName: IEventName, listener: IEventListener<never[]>];

    /**
     * Occurs after an existing listener is removed.
     */
    'removeListener': [eventName: IEventName, listener: IEventListener<never[]>];
}

/**
 * Event names declared by the consumer or supplied by the emitter.
 */
export type IEventNames<TEvents> = Extract<keyof TEvents, IEventName> | keyof IEventEmitterEvents;

/**
 * The argument tuple for an event. Custom declarations take priority over
 * built-in declarations with the same name.
 */
export type IEventArgs<TEvents, TEvent extends IEventNames<TEvents>> = TEvent extends keyof TEvents
    ? TEvents[TEvent] extends unknown[] ? TEvents[TEvent] : never
    : TEvent extends keyof IEventEmitterEvents ? IEventEmitterEvents[TEvent] : never;

/**
 * A synchronous event emitter with optional event argument checking.
 *
 * Listeners run in registration order, with this bound to the emitter.
 * Listener calls finish before emit returns, and return values are ignored.
 *
 * @typeParam T The event names and their argument tuples.
 */
export interface IEventEmitter<T extends Record<keyof T, unknown[]> = IEventMap> {

    /**
     * Registers a listener at the end of the event's listener list.
     *
     * Repeated registrations are retained and invoked separately.
     *
     * @param eventName The event to listen for.
     * @param listener The callback to invoke.
     * @returns This emitter, allowing calls to be chained.
     *
     * @throws E_INVALID_EVENT_OPTIONS if eventName is not a string or symbol.
     * @throws E_INVALID_EVENT_LISTENER if listener is not a function.
     */
    on<TEv extends IEventNames<T>>(
        eventName: TEv,
        listener: IEventListener<IEventArgs<T, TEv>>,
    ): this;

    /**
     * Registers a listener. This is an alias for on.
     *
     * @see on
     */
    addListener<TEv extends IEventNames<T>>(
        eventName: TEv,
        listener: IEventListener<IEventArgs<T, TEv>>,
    ): this;

    /**
     * Registers a listener at the start of the event's listener list.
     *
     * @param eventName The event to listen for.
     * @param listener The callback to invoke before previously registered listeners.
     * @returns This emitter, allowing calls to be chained.
     *
     * @throws E_INVALID_EVENT_OPTIONS if eventName is not a string or symbol.
     * @throws E_INVALID_EVENT_LISTENER if listener is not a function.
     */
    prependListener<TEv extends IEventNames<T>>(
        eventName: TEv,
        listener: IEventListener<IEventArgs<T, TEv>>,
    ): this;

    /**
     * Registers a listener that runs once for the specified event.
     *
     * The listener is removed before it is called.
     * Repeated registrations are treated as separate listeners.
     *
     * @param eventName The event to listen for.
     * @param listener The callback to invoke.
     * @returns This emitter, allowing calls to be chained.
     *
     * @throws E_INVALID_EVENT_OPTIONS if eventName is not a string or symbol.
     * @throws E_INVALID_EVENT_LISTENER if listener is not a function.
     */
    once<TEv extends IEventNames<T>>(
        eventName: TEv,
        listener: IEventListener<IEventArgs<T, TEv>>,
    ): this;

    /**
     * Registers a one-time listener at the start of the listener list.
     *
     * The listener is removed before it is called.
     *
     * @param eventName The event to listen for.
     * @param listener The callback to invoke before previously registered listeners.
     * @returns This emitter, allowing calls to be chained.
     *
     * @throws E_INVALID_EVENT_OPTIONS if eventName is not a string or symbol.
     * @throws E_INVALID_EVENT_LISTENER if listener is not a function.
     */
    prependOnceListener<TEv extends IEventNames<T>>(
        eventName: TEv,
        listener: IEventListener<IEventArgs<T, TEv>>,
    ): this;

    /**
     * Removes the last matching listener in the event's listener list.
     *
     * Pass the original callback supplied during registration.
     * Each call removes at most one registration.
     *
     * @param eventName The event whose listener should be removed.
     * @param listener The original callback.
     * @returns This emitter, allowing calls to be chained.
     *
     * @throws E_INVALID_EVENT_OPTIONS if eventName is not a string or symbol.
     * @throws E_INVALID_EVENT_LISTENER if listener is not a function.
     */
    removeListener<TEv extends IEventNames<T>>(
        eventName: TEv,
        listener: IEventListener<IEventArgs<T, TEv>>,
    ): this;

    /**
     * Removes a listener. This is an alias for removeListener.
     *
     * @see removeListener
     */
    off<TEv extends IEventNames<T>>(
        eventName: TEv,
        listener: IEventListener<IEventArgs<T, TEv>>,
    ): this;

    /**
     * Removes all listeners for an event, or for every event when omitted.
     *
     * @param eventName The event to clear. An empty string is a valid event name.
     * @returns This emitter, allowing calls to be chained.
     * @throws E_INVALID_EVENT_OPTIONS if a provided eventName is not a string or symbol.
     */
    removeAllListeners<TEv extends IEventNames<T>>(eventName?: TEv): this;

    /**
     * Invokes the event's listeners synchronously in their current order.
     *
     * Dispatch uses a snapshot of the listeners. Changes during dispatch affect
     * later emissions; one-time listeners removed before their turn are skipped
     * even when present in the snapshot. Listener return values have no effect.
     *
     * @param eventName The event to emit.
     * @param args The arguments passed to each listener.
     * @returns Whether the event had listeners.
     *
     * @throws E_INVALID_EVENT_OPTIONS if eventName is not a string or symbol.
     * @throws The error payload if an error event has no listener and contains an Error.
     * @throws E_UNHANDLED_ERROR_EVENT for an unhandled non-Error payload.
     * @throws Any synchronous exception raised by a listener.
     */
    emit<TEv extends IEventNames<T>>(eventName: TEv, ...args: IEventArgs<T, TEv>): boolean;

    /**
     * Returns a copy of the event's original listener callbacks.
     *
     * The callbacks retain their original identity.
     * Changing the returned array does not change registrations.
     *
     * @param eventName The event to inspect.
     * @returns The callbacks in invocation order, or an empty array.
     * @throws E_INVALID_EVENT_OPTIONS if eventName is not a string or symbol.
     */
    listeners<TEv extends IEventNames<T>>(
        eventName: TEv,
    ): Array<IEventListener<IEventArgs<T, TEv>>>;

    /**
     * Compatibility placeholder for structural emitter consumers.
     *
     * @deprecated This method is not implemented and always throws.
     */
    rawListeners<TEv extends IEventNames<T>>(eventName: TEv): never;

    /**
     * Counts the listeners registered for an event.
     *
     * @param eventName The event to inspect.
     * @param listener An optional original listener to restrict the count to.
     * @returns The number of matching registrations, including duplicates.
     * @throws E_INVALID_EVENT_OPTIONS if eventName is not a string or symbol.
     */
    listenerCount<TEv extends IEventNames<T>>(
        eventName: TEv,
        listener?: IEventListener<IEventArgs<T, TEv>>,
    ): number;

    /**
     * Lists the names of events with registered listeners.
     *
     * @returns String event names followed by symbol event names.
     */
    eventNames(): Array<IEventNames<T>>;

    /**
     * Returns the instance's soft listener limit.
     *
     * Without an instance override, this follows the latest defaultMaxListeners.
     * Zero and Infinity disable listener-count warnings.
     */
    getMaxListeners(): number;

    /**
     * Sets the instance's soft listener limit.
     *
     * The limit must be a non-negative safe integer or Infinity. Zero and
     * Infinity disable warnings. Exceeding the limit does not prevent registration.
     *
     * @param count The new limit.
     * @returns This emitter, allowing calls to be chained.
     *
     * @throws E_INVALID_MAX_LISTENERS if count is not an accepted limit.
     */
    setMaxListeners(count: number): this;

}

/**
 * Options for waiting on a single event.
 */
export interface IEventOnceOptions {

    /**
     * Cancels the wait with E_ABORTED, preserving signal.reason as its origin.
     * An already-aborted signal rejects the wait before listeners are registered.
     */
    signal?: AbortSignal;
}

/**
 * The subscription methods required by the static event wait.
 *
 * Compatible sources must remove the same callback that was registered. Other
 * source methods and the source's internal storage are not used by the wait.
 */
export interface ICompatibleEventEmitter {

    /**
     * Registers a callback for one occurrence of an event.
     */
    once(eventName: IEventName, listener: IEventListener): unknown;

    /**
     * Removes a previously registered callback.
     */
    removeListener(eventName: IEventName, listener: IEventListener): unknown;
}
