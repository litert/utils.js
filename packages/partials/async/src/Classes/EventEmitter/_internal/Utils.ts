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

/**
 * @internal Reject non-callable listener values before registration changes.
 */
export function validateListenerCallback(ev: tL.IEventName, l: unknown): void {

    if (typeof l !== 'function') {

        throw new eL.E_INVALID_EVENT_LISTENER({ 'event': ev, 'value': l });
    }
}

/**
 * @internal Accept non-negative safe integers and Infinity as listener limits.
 */
export function validateMaxListeners(n: unknown): void {

    if (typeof n !== 'number' || (n !== Infinity && (!Number.isSafeInteger(n) || n < 0))) {

        throw new eL.E_INVALID_MAX_LISTENERS({ 'value': n });
    }
}

/**
 * @internal Validates a public event name before accessing event storage.
 */
export function validateEventName(ev: unknown): asserts ev is tL.IEventName {

    if (typeof ev !== 'string' && typeof ev !== 'symbol') {

        throw new eL.E_INVALID_EVENT_OPTIONS({ 'eventName': ev });
    }
}

/**
 * @internal Validates the options container without changing its contents.
 */
export function validateOnceOptions(o: unknown): asserts o is tL.IEventOnceOptions {

    if (o === null || typeof o !== 'object' || Array.isArray(o)) {

        throw new eL.E_INVALID_EVENT_OPTIONS({ 'value': o });
    }
}

/**
 * @internal Identifies EventTarget-compatible sources without realm checks.
 */
export function isEventTarget(emitter: unknown): emitter is EventTarget {

    if (emitter === null || (typeof emitter !== 'object' && typeof emitter !== 'function')) {

        return false;
    }

    const source = emitter as EventTarget;

    return typeof source.addEventListener === 'function'
        && typeof source.removeEventListener === 'function';
}

/**
 * @internal Identifies event-emitter-compatible sources structurally.
 */
export function isCompatibleEmitter(emitter: unknown): emitter is tL.ICompatibleEventEmitter {

    if (emitter === null || (typeof emitter !== 'object' && typeof emitter !== 'function')) {

        return false;
    }

    const source = emitter as tL.ICompatibleEventEmitter;

    return typeof source.once === 'function'
        && typeof source.removeListener === 'function';
}

export interface IStrategy {

    readonly hasErrorEvent: boolean;

    once(eventName: tL.IEventName, listener: tL.IEventListener): void;

    off(eventName: tL.IEventName, listener: tL.IEventListener): void;

    validateEventName(ev: tL.IEventName): void;
}

class EventTargetStrategy implements IStrategy {

    public readonly hasErrorEvent = false;

    public constructor(private readonly _evTarget: EventTarget) {}

    public once(eventName: tL.IEventName, listener: tL.IEventListener): void {

        this._evTarget.addEventListener(eventName as string, listener, { 'once': true });
    }

    public off(eventName: tL.IEventName, listener: tL.IEventListener): void {

        this._evTarget.removeEventListener(eventName as string, listener);
    }

    public validateEventName(ev: tL.IEventName): void {

        if (typeof ev !== 'string') {

            throw new eL.E_INVALID_EVENT_OPTIONS({ 'eventName': ev });
        }
    }
}

class EmitterStrategy implements IStrategy {

    public readonly hasErrorEvent = true;

    public constructor(private readonly _emitter: tL.ICompatibleEventEmitter) {}

    public once(eventName: tL.IEventName, listener: tL.IEventListener): void {

        this._emitter.once(eventName, listener);
    }

    public off(eventName: tL.IEventName, listener: tL.IEventListener): void {

        this._emitter.removeListener(eventName, listener);
    }

    public validateEventName(ev: tL.IEventName): void {
        switch (typeof ev) {
            case 'string':
            case 'symbol':
                break;
            default:
                throw new eL.E_INVALID_EVENT_OPTIONS({ 'eventName': ev });
        }
    }
}

export function createStrategy(emitter: tL.ICompatibleEventEmitter | EventTarget): IStrategy {

    if (isCompatibleEmitter(emitter)) {
        return new EmitterStrategy(emitter);
    }

    if (isEventTarget(emitter)) {
        return new EventTargetStrategy(emitter);
    }

    throw new eL.E_INVALID_EVENT_SOURCE({ 'value': emitter });
}

/**
 * @internal Creates a private dependent signal and validates its source.
 */
export function prepareAbortSignal(signal: unknown): IMaybeVoid<AbortSignal> {

    if (signal === undefined) {

        return;
    }

    try {

        // The native operation validates the signal, including signals from other realms.
        return AbortSignal.any([signal as AbortSignal]);
    }
    catch (error) {

        throw new eL.E_INVALID_EVENT_OPTIONS({ 'option': 'signal', 'value': signal }, error);
    }
}
