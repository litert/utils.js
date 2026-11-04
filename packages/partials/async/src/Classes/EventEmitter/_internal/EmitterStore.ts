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

import type { IMaybeVoid } from '@litert/utils-ts-types';
import type * as tL from '../Typings.js';
import * as eL from '../Errors.js';
import * as uI from './Utils.js';
import { EventStore } from './EventStore.js';
import type * as tI from './Typings.js';

/**
 * @internal
 * Shared empty result for allocation-free missing-event lookups.
 */
const EMPTY_LISTENERS: readonly tI.IListenerWrapper[] = [];

/**
 * @internal
 * Owns event buckets, listener limits, and warning state.
 */
export class EmitterStore {

    private static _$defaultMaxListeners: number = 10;

    private _events: Record<tL.IEventName, EventStore> = Object.create(null);

    private readonly _emitter: unknown;

    private _maxListeners?: number;

    public static get defaultMaxListeners(): number {

        return EmitterStore._$defaultMaxListeners;
    }

    public static set defaultMaxListeners(count: number) {

        uI.validateMaxListeners(count);
        EmitterStore._$defaultMaxListeners = count;
    }

    public constructor(emitter: unknown) {

        this._emitter = emitter;
    }

    public setMaxListeners(count: number): void {

        uI.validateMaxListeners(count);
        this._maxListeners = count;
    }

    public getMaxListeners(): number {

        return this._maxListeners ?? EmitterStore.defaultMaxListeners;
    }

    public add(
        event: tL.IEventName,
        listener: tI.IStoredListener,
        prepend: boolean = false,
        once: boolean = false,
    ): void {

        const store = this._events[event] ??= new EventStore(event, this._emitter);

        store.add(listener, prepend, once);

        this._checkMaxListenerLimits(store, event);
    }

    private _checkMaxListenerLimits(store: EventStore, event: tL.IEventName): void {

        const listenerCount = store.count();
        const maxListeners = this.getMaxListeners();

        if (maxListeners > 0 && listenerCount > maxListeners && !store.warned) {

            store.warned = true;

            // eslint-disable-next-line no-console
            console.warn(new eL.E_MAX_LISTENERS_EXCEEDED({
                'emitter': this._emitter,
                'eventName': event,
                'listenerCount': listenerCount,
                'maxListeners': maxListeners
            }));
        }
    }

    public removeByPlainListener(
        event: tL.IEventName,
        listener: tI.IStoredListener,
    ): IMaybeVoid<tI.IListenerWrapper> {

        const store = this._events[event];
        const removed = store?.removeByPlainListener(listener);

        // recycle store only if it exists and empty
        if (0 === store?.count()) {

            delete this._events[event];
        }

        return removed;
    }

    public removeByWrapper(record: tI.IListenerWrapper): boolean {

        const store = this._events[record.event];

        if (!store?.removeByWrapper(record)) {

            return false;
        }

        if (!store.count()) {

            delete this._events[record.event];
        }

        return true;
    }

    public removeByEvent(event: tL.IEventName): void {

        delete this._events[event];
    }

    public removeAll(): void {

        this._events = Object.create(null);
    }

    public getEventNames(): tL.IEventName[] {

        const strNames: tL.IEventName[] = Object.getOwnPropertyNames(this._events);
        return strNames.concat(Object.getOwnPropertySymbols(this._events));
    }

    public getListenerList(event: tL.IEventName): readonly tI.IListenerWrapper[] {

        return this._events[event]?.getAll() ?? EMPTY_LISTENERS;
    }

    public hasListener(event: tL.IEventName): boolean {

        return !!this._events[event]?.count();
    }
}
