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
import * as uI from './_internal/Utils.js';
import * as eL from './Errors.js';
import { EmitterStore } from './_internal/EmitterStore.js';
import type * as tI from './_internal/Typings.js';
import { EventEmitterStatic } from './_internal/EventEmitterStatic.js';

/**
 * A typed event emitter that invokes listeners synchronously.
 *
 * @typeParam T Maps custom event names to their argument tuples.
 * @event error Emitted errors must be handled by a registered listener.
 * @event newListener Emitted before a listener is registered.
 * @event removeListener Emitted after a listener is removed.
 *
 * @example
 * ```ts
 * // Raw emitter usage
 * interface IAppEvents { data: [message: string]; error: [error: Error]; }
 * const emitter = new EventEmitter<IAppEvents>();
 * emitter.on('error', error => console.error(error));
 * emitter.on('data', message => console.log(message));
 * emitter.emit('data', 'ready');
 *
 * // Extending emitter
 * class MyClass extends EventEmitter<IAppEvents> {}
 * const my = new MyClass();
 * my.on('error', e => console.error(e));
 * ```
 */
export class EventEmitter<T extends Record<keyof T, unknown[]> = tL.IEventMap>
    extends EventEmitterStatic
    implements tL.IEventEmitter<T> {

    private readonly _store = new EmitterStore(this);

    public on<TEv extends tL.IEventNames<T>>(
        eventName: TEv,
        listener: tL.IEventListener<tL.IEventArgs<T, TEv>>,
    ): this {

        return this._addListener(eventName, listener, false, false);
    }

    public addListener<TEv extends tL.IEventNames<T>>(
        eventName: TEv,
        listener: tL.IEventListener<tL.IEventArgs<T, TEv>>,
    ): this {

        return this.on(eventName, listener);
    }

    public prependListener<TEv extends tL.IEventNames<T>>(
        eventName: TEv,
        listener: tL.IEventListener<tL.IEventArgs<T, TEv>>,
    ): this {

        return this._addListener(eventName, listener, true, false);
    }

    public once<TEv extends tL.IEventNames<T>>(
        eventName: TEv,
        listener: tL.IEventListener<tL.IEventArgs<T, TEv>>,
    ): this {

        return this._addListener(eventName, listener, false, true);
    }

    public prependOnceListener<TEv extends tL.IEventNames<T>>(
        eventName: TEv,
        listener: tL.IEventListener<tL.IEventArgs<T, TEv>>,
    ): this {

        return this._addListener(eventName, listener, true, true);
    }

    private _addListener(
        eventName: tL.IEventName,
        listener: tI.IStoredListener,
        prepend: boolean,
        once: boolean,
    ): this {

        uI.validateEventName(eventName);
        uI.validateListenerCallback(eventName, listener);

        if (this._store.hasListener('newListener')) {

            this._emit('newListener', [eventName, listener]);
        }

        this._store.add(eventName, listener, prepend, once);

        return this;
    }

    public removeListener<TEv extends tL.IEventNames<T>>(
        eventName: TEv,
        listener: tL.IEventListener<tL.IEventArgs<T, TEv>>,
    ): this {

        uI.validateEventName(eventName);
        uI.validateListenerCallback(eventName, listener);

        const removed = this._store.removeByPlainListener(eventName, listener);

        if (removed && this._store.hasListener('removeListener')) {

            this._emit('removeListener', [eventName, removed.plainListener]);
        }

        return this;
    }

    public off<TEv extends tL.IEventNames<T>>(
        eventName: TEv,
        listener: tL.IEventListener<tL.IEventArgs<T, TEv>>,
    ): this {

        return this.removeListener(eventName, listener);
    }

    public removeAllListeners<TEv extends tL.IEventNames<T>>(eventName?: TEv): this {

        if (eventName !== undefined) {

            uI.validateEventName(eventName);

            // fast path if no listeners for event 'removeListener'
            if (!this._store.hasListener('removeListener')) {

                this._store.removeByEvent(eventName);
                return this;
            }

            const listeners = this._store.getListenerList(eventName).slice();

            for (let idx = listeners.length - 1; idx >= 0; idx--) {

                this.removeListener(eventName, listeners[idx].plainListener);
            }

            return this;
        }

        if (this._store.hasListener('removeListener')) {

            for (const name of this._store.getEventNames()) {

                if (name !== 'removeListener') {

                    this.removeAllListeners(name as tL.IEventNames<T>);
                }
            }

            this.removeAllListeners('removeListener');
        }

        this._store.removeAll();
        return this;
    }

    public emit<TEv extends tL.IEventNames<T>>(
        eventName: TEv,
        ...args: tL.IEventArgs<T, TEv>
    ): boolean {

        uI.validateEventName(eventName);
        return this._emit(eventName, args);
    }

    private _emit(eventName: tL.IEventName, args: unknown[]): boolean {

        const listeners = this._store.getListenerList(eventName);

        if (listeners.length === 0) {

            if (eventName === 'error') {

                const error = args[0];

                if (error instanceof Error) {

                    throw error;
                }

                throw new eL.E_UNHANDLED_ERROR_EVENT({ 'payload': error }, error);
            }

            return false;
        }

        if (listeners.length === 1) {

            this._callListener(listeners[0], eventName, args);
            return true;
        }

        for (const wrapped of listeners.slice()) {

            this._callListener(wrapped, eventName, args);
        }

        return true;
    }

    private _callListener(
        wrapped: tI.IListenerWrapper,
        eventName: tL.IEventName,
        args: unknown[],
    ): void {

        if (wrapped.once) {

            if (!this._store.removeByWrapper(wrapped)) {

                return;
            }

            if (this._store.hasListener('removeListener')) {

                this._emit('removeListener', [eventName, wrapped.plainListener]);
            }
        }

        wrapped.listener(...args);
    }

    public setMaxListeners(count: number): this {

        this._store.setMaxListeners(count);
        return this;
    }

    public getMaxListeners(): number {

        return this._store.getMaxListeners();
    }

    public listeners<TEv extends tL.IEventNames<T>>(
        eventName: TEv,
    ): Array<tL.IEventListener<tL.IEventArgs<T, TEv>>> {

        uI.validateEventName(eventName);
        return this._store.getListenerList(eventName).map(w => w.plainListener);
    }

    /**
     * Compatibility placeholder for structural emitter consumers.
     *
     * @deprecated This method is not implemented and always throws.
     */
    public rawListeners<TEv extends tL.IEventNames<T>>(eventName: TEv): never {

        void eventName;
        throw new Error('Not implemented');
    }

    public listenerCount<TEv extends tL.IEventNames<T>>(
        eventName: TEv,
        listener?: tL.IEventListener<tL.IEventArgs<T, TEv>>,
    ): number {

        uI.validateEventName(eventName);

        const listeners = this._store.getListenerList(eventName);

        if (listener === undefined) {

            return listeners.length;
        }

        return listeners.filter(w => w.plainListener === listener).length;
    }

    public eventNames(): Array<tL.IEventNames<T>> {

        return this._store.getEventNames() as Array<tL.IEventNames<T>>;
    }
}
