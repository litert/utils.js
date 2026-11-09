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
import type { IAsyncFunction, IDict } from '@litert/utils-ts-types';

/**
 * @internal
 */
type ISingleFlightCallIdMaker<T extends IAsyncFunction> = (...args: Parameters<T>) => string;

/**
 * @internal
 */
const DEFAULT_CALL_ID = 'default';

/**
 * Deduplicate pending asynchronous calls by call ID.
 *
 * Calls with the same ID share one underlying execution and its result or error.
 * After that execution settles, a later call starts a new execution.
 */
export class SingleFlightController<T extends IAsyncFunction> {

    private readonly _fn: T;

    private _promises: IDict<ReturnType<T>> = {};

    private readonly _makeCallId: ISingleFlightCallIdMaker<T> | null;

    /**
     * Deduplicate pending asynchronous calls by call ID.
     *
     * @param fn            The asynchronous function to wrap.
     * @param callIdMaker   Generate a string ID from the call arguments, or pass
     *                      null to share one pending execution across all arguments.
     */
    public constructor(fn: T, callIdMaker: ISingleFlightCallIdMaker<T> | null) {

        this._fn = fn;
        this._makeCallId = callIdMaker;
    }

    /**
     * Call the function or join a pending execution with the same call ID.
     *
     * The first call supplies the arguments for the shared execution. A null
     * callIdMaker groups all calls together, regardless of their arguments.
     * Sharing execution does not guarantee identical returned Promise objects.
     *
     * @param args  The arguments to pass to the function and call ID maker.
     *
     * @returns A promise for the shared result, rejecting with the original error
     *          if the function or call ID maker fails.
     */
    public async call(...args: Parameters<T>): Promise<Awaited<ReturnType<T>>> {

        const callId = this._makeCallId?.(...args) ?? DEFAULT_CALL_ID;

        let pr = this._promises[callId];

        if (pr !== undefined) {

            return pr as Promise<Awaited<ReturnType<T>>>;
        }

        pr = this._promises[callId] = this._fn(...args) as ReturnType<T>;

        try {

            return await (pr as Promise<Awaited<ReturnType<T>>>);
        }
        finally {

            delete this._promises[callId]; // Reset the promise after it resolves or rejects
        }
    }

    /**
     * Wrap an asynchronous function to deduplicate pending calls by call ID.
     *
     * @param fn            The asynchronous function to wrap.
     * @param callIdMaker   Generate a string ID from the call arguments, or pass
     *                      null to share one pending execution across all arguments.
     *
     * @returns A function with the original type that shares pending executions.
     */
    public static wrap<T extends IAsyncFunction>(fn: T, callIdMaker: ISingleFlightCallIdMaker<T> | null): T {

        const ctrl = new SingleFlightController(fn, callIdMaker);

        return (function(...args: Parameters<T>): ReturnType<T> {

            return ctrl.call(...args) as ReturnType<T>;
        }) as unknown as T;
    }
}
