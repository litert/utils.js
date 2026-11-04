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
import type * as tI from './Typings.js';

/**
 * @internal
 * Stores the listener registrations and warning state for one event.
 */
export class EventStore {

    private readonly _listeners: tI.IListenerWrapper[] = [];

    private readonly _emitter: unknown;

    private readonly _eventName: tL.IEventName;

    public warned: boolean = false;

    public constructor(eventName: tL.IEventName, emitter: unknown) {

        this._emitter = emitter;
        this._eventName = eventName;
    }

    public count(): number {

        return this._listeners.length;
    }

    public add(listener: tI.IStoredListener, prepend: boolean = false, once: boolean = false): void {

        const wrapped = this._wrap(listener, once);

        if (prepend) {

            this._listeners.unshift(wrapped);
        }
        else {

            this._listeners.push(wrapped);
        }
    }

    private _wrap(listener: tI.IStoredListener, once: boolean): tI.IListenerWrapper {

        return {
            'event': this._eventName,
            'listener': listener.bind(this._emitter),
            'plainListener': listener,
            'once': once,
        };
    }

    public removeByPlainListener(listener: tI.IStoredListener): IMaybeVoid<tI.IListenerWrapper> {

        for (let idx = this._listeners.length - 1; idx >= 0; idx--) {

            const wrapped = this._listeners[idx];

            if (wrapped.plainListener === listener) {

                this._listeners.splice(idx, 1);
                return wrapped;
            }
        }

        return undefined;
    }

    public removeByWrapper(record: tI.IListenerWrapper): boolean {

        const idx = this._listeners.indexOf(record);

        if (idx < 0) {

            return false;
        }

        this._listeners.splice(idx, 1);
        return true;
    }

    public getAll(): tI.IListenerWrapper[] {

        return this._listeners;
    }
}
